from decimal import Decimal, ROUND_HALF_UP
from django.core.exceptions import ValidationError
from django.core.validators import MinValueValidator
from django.db import models, transaction
from django.utils import timezone

from apps.core.models import TimestampedModel


class Supplier(TimestampedModel):
    """External supplier providing products to EcoStock warehouses."""
    name = models.CharField(max_length=200)
    code = models.CharField(max_length=30, unique=True, blank=True)
    contact_person = models.CharField(max_length=150, blank=True)
    email = models.EmailField(blank=True)
    phone = models.CharField(max_length=30)
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, blank=True, default='France')
    tax_number = models.CharField(max_length=50, blank=True)
    payment_terms = models.CharField(max_length=100, default='Net 30')
    lead_time_days = models.IntegerField(default=7, validators=[MinValueValidator(0)])
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=Decimal('5.00'))
    notes = models.TextField(blank=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.code})" if self.code else self.name

    def save(self, *args, **kwargs):
        if not self.code:
            count = Supplier.objects.count() + 1
            while Supplier.objects.filter(code=f"SUP-{count:03d}").exists():
                count += 1
            self.code = f"SUP-{count:03d}"
        super().save(*args, **kwargs)


class PurchaseOrder(TimestampedModel):
    """Supplier procurement order that updates warehouse & product stock upon receipt."""
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('ordered', 'Ordered'),
        ('partially_received', 'Partially Received'),
        ('received', 'Received'),
        ('cancelled', 'Cancelled'),
    ]

    order_number = models.CharField(max_length=50, unique=True, editable=False)
    supplier = models.ForeignKey(
        Supplier,
        on_delete=models.PROTECT,
        related_name='purchase_orders',
    )
    warehouse = models.ForeignKey(
        'inventory.Warehouse',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='purchase_orders',
    )
    status = models.CharField(max_length=25, choices=STATUS_CHOICES, default='draft')
    order_date = models.DateField(default=timezone.localdate)
    expected_delivery_date = models.DateField(null=True, blank=True)
    received_date = models.DateTimeField(null=True, blank=True)
    total_amount = models.DecimalField(max_digits=12, decimal_places=2, default=Decimal('0.00'))
    notes = models.TextField(blank=True)
    created_by = models.ForeignKey(
        'accounts.User',
        on_delete=models.SET_NULL,
        null=True,
        related_name='purchase_orders',
    )

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.order_number} - {self.supplier.name}"

    def _generate_order_number(self):
        date_str = timezone.now().strftime('%Y%m%d')
        prefix = f"PO-{date_str}-"
        count = PurchaseOrder.objects.filter(order_number__startswith=prefix).count() + 1
        while PurchaseOrder.objects.filter(order_number=f"{prefix}{count:03d}").exists():
            count += 1
        return f"{prefix}{count:03d}"

    def recalculate_total(self):
        total = Decimal('0.00')
        for item in self.items.all():
            total += Decimal(item.quantity_ordered) * item.unit_cost
        self.total_amount = total.quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = self._generate_order_number()
        super().save(*args, **kwargs)

    @transaction.atomic
    def receive_items(self, user=None, item_quantities=None):
        """
        Receive ordered items (all remaining if item_quantities is None, or a dict
        mapping str(item.id) -> int quantity to receive now).
        Updates product stock, warehouse stock, and logs purchase StockMovements.
        """
        from apps.inventory.models import StockMovement, WarehouseStock

        if self.status in ('cancelled', 'received'):
            raise ValidationError(f"Cannot receive purchase order in status '{self.status}'.")

        items = list(self.items.select_related('product'))
        if not items:
            raise ValidationError("Purchase order has no items.")

        received_any = False
        for item in items:
            remaining = item.quantity_ordered - item.quantity_received
            if remaining <= 0:
                continue

            if item_quantities is None:
                qty_to_receive = remaining
            else:
                qty_to_receive = int(item_quantities.get(str(item.id), 0))

            if qty_to_receive <= 0:
                continue
            if qty_to_receive > remaining:
                raise ValidationError(
                    f"Cannot receive {qty_to_receive} units of {item.product.name}; only {remaining} remaining."
                )

            item.quantity_received += qty_to_receive
            item.save(update_fields=['quantity_received', 'updated_at'])

            product = item.product
            product.stock_quantity += qty_to_receive
            product.save(update_fields=['stock_quantity', 'updated_at'])

            if self.warehouse:
                ws, _ = WarehouseStock.objects.get_or_create(
                    warehouse=self.warehouse,
                    product=product,
                    defaults={'quantity': 0, 'min_stock_level': product.min_stock_level},
                )
                ws.quantity += qty_to_receive
                ws.save(update_fields=['quantity', 'updated_at'])

            StockMovement.objects.create(
                product=product,
                warehouse=self.warehouse,
                movement_type='purchase',
                quantity=qty_to_receive,
                reference=self.order_number,
                notes=f"Received from supplier {self.supplier.name}",
                user=user,
            )
            received_any = True

        if not received_any:
            raise ValidationError("No receivable quantities provided.")

        all_received = all(i.quantity_received >= i.quantity_ordered for i in items)
        self.status = 'received' if all_received else 'partially_received'
        if all_received:
            self.received_date = timezone.now()
        self.save(update_fields=['status', 'received_date', 'updated_at'])
        return self


class PurchaseOrderItem(TimestampedModel):
    """Line item inside a supplier purchase order."""
    purchase_order = models.ForeignKey(
        PurchaseOrder,
        on_delete=models.CASCADE,
        related_name='items',
    )
    product = models.ForeignKey(
        'inventory.Product',
        on_delete=models.PROTECT,
        related_name='purchase_order_items',
    )
    quantity_ordered = models.IntegerField(validators=[MinValueValidator(1)])
    quantity_received = models.IntegerField(default=0, validators=[MinValueValidator(0)])
    unit_cost = models.DecimalField(max_digits=12, decimal_places=2, validators=[MinValueValidator(0)])

    class Meta:
        ordering = ['created_at']

    @property
    def line_total(self):
        return (Decimal(self.quantity_ordered) * self.unit_cost).quantize(
            Decimal('0.01'), rounding=ROUND_HALF_UP
        )
