from decimal import Decimal
from django.db import transaction
from django.db.models import Sum
from rest_framework import serializers

from .models import Supplier, PurchaseOrder, PurchaseOrderItem


class SupplierSerializer(serializers.ModelSerializer):
    total_orders = serializers.SerializerMethodField()
    open_orders_count = serializers.SerializerMethodField()
    total_spent = serializers.SerializerMethodField()

    class Meta:
        model = Supplier
        fields = '__all__'

    def get_total_orders(self, obj):
        return obj.purchase_orders.filter(is_active=True).count()

    def get_open_orders_count(self, obj):
        return obj.purchase_orders.filter(
            is_active=True,
            status__in=['draft', 'ordered', 'partially_received'],
        ).count()

    def get_total_spent(self, obj):
        total = (
            obj.purchase_orders.filter(is_active=True)
            .exclude(status='cancelled')
            .aggregate(total=Sum('total_amount'))['total']
            or Decimal('0.00')
        )
        return str(total)


class PurchaseOrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_sku = serializers.CharField(source='product.sku', read_only=True)
    line_total = serializers.ReadOnlyField()

    class Meta:
        model = PurchaseOrderItem
        fields = [
            'id',
            'product',
            'product_name',
            'product_sku',
            'quantity_ordered',
            'quantity_received',
            'unit_cost',
            'line_total',
        ]
        read_only_fields = ['id', 'quantity_received']


class PurchaseOrderSerializer(serializers.ModelSerializer):
    supplier_name = serializers.CharField(source='supplier.name', read_only=True)
    supplier_code = serializers.CharField(source='supplier.code', read_only=True)
    warehouse_name = serializers.CharField(source='warehouse.name', read_only=True)
    created_by_name = serializers.SerializerMethodField()
    items = PurchaseOrderItemSerializer(many=True)

    class Meta:
        model = PurchaseOrder
        fields = [
            'id',
            'order_number',
            'supplier',
            'supplier_name',
            'supplier_code',
            'warehouse',
            'warehouse_name',
            'status',
            'order_date',
            'expected_delivery_date',
            'received_date',
            'total_amount',
            'notes',
            'created_by',
            'created_by_name',
            'items',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'order_number', 'received_date', 'total_amount', 'created_by']

    def get_created_by_name(self, obj):
        if obj.created_by:
            return obj.created_by.get_full_name() or obj.created_by.username
        return None

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("At least one item is required in a purchase order.")
        return value

    @transaction.atomic
    def create(self, validated_data):
        items_data = validated_data.pop('items', [])
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            validated_data['created_by'] = request.user
        po = PurchaseOrder.objects.create(**validated_data)
        for item_data in items_data:
            PurchaseOrderItem.objects.create(purchase_order=po, **item_data)
        po.recalculate_total()
        po.save(update_fields=['total_amount', 'updated_at'])
        return po

    @transaction.atomic
    def update(self, instance, validated_data):
        items_data = validated_data.pop('items', None)
        if instance.status in ('received', 'cancelled') and items_data is not None:
            raise serializers.ValidationError("Cannot modify items on a completed or cancelled purchase order.")

        for attr, val in validated_data.items():
            setattr(instance, attr, val)
        instance.save()

        if items_data is not None:
            instance.items.all().delete()
            for item_data in items_data:
                PurchaseOrderItem.objects.create(purchase_order=instance, **item_data)
            instance.recalculate_total()
            instance.save(update_fields=['total_amount', 'updated_at'])

        return instance
