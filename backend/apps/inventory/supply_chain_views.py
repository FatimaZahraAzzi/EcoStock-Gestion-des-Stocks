from datetime import timedelta
from decimal import Decimal, ROUND_HALF_UP
from django.db.models import F, Sum, Count, Q
from django.utils import timezone
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.inventory.models import Category, Product, StockMovement, Warehouse, WarehouseStock
from apps.sales.models import SaleItem
from apps.suppliers.models import PurchaseOrder, Supplier


class SupplyChainAnalyticsViewSet(viewsets.ViewSet):
    """Supply chain KPIs, warehouse valuation, supplier performance, and demand forecasting."""
    permission_classes = [IsAuthenticated]

    def _quantize(self, value):
        return Decimal(str(value or 0)).quantize(Decimal('0.01'), rounding=ROUND_HALF_UP)

    @action(detail=False, methods=['get'])
    def summary(self, request):
        products_qs = Product.objects.filter(is_active=True)
        total_products = products_qs.count()
        total_units = products_qs.aggregate(total=Sum('stock_quantity'))['total'] or 0

        cost_val = Decimal('0.00')
        retail_val = Decimal('0.00')
        for p in products_qs.only('stock_quantity', 'cost_price', 'selling_price'):
            cost_val += Decimal(p.stock_quantity) * p.cost_price
            retail_val += Decimal(p.stock_quantity) * p.selling_price

        low_stock_count = products_qs.filter(
            stock_quantity__gt=0,
            stock_quantity__lte=F('min_stock_level'),
        ).count()
        out_of_stock_count = products_qs.filter(stock_quantity=0).count()

        active_warehouses = Warehouse.objects.filter(is_active=True).count()
        active_suppliers = Supplier.objects.filter(is_active=True).count()
        open_pos_qs = PurchaseOrder.objects.filter(
            is_active=True,
            status__in=['draft', 'ordered', 'partially_received'],
        )
        open_po_count = open_pos_qs.count()
        open_po_value = open_pos_qs.aggregate(total=Sum('total_amount'))['total'] or Decimal('0.00')

        last_30_days = timezone.now() - timedelta(days=30)
        recent_movements_count = StockMovement.objects.filter(created_at__gte=last_30_days).count()

        return Response({
            'total_products': total_products,
            'total_units': total_units,
            'inventory_cost_value': str(self._quantize(cost_val)),
            'inventory_retail_value': str(self._quantize(retail_val)),
            'low_stock_count': low_stock_count,
            'out_of_stock_count': out_of_stock_count,
            'active_warehouses': active_warehouses,
            'active_suppliers': active_suppliers,
            'open_purchase_orders_count': open_po_count,
            'open_purchase_orders_value': str(self._quantize(open_po_value)),
            'recent_movements_30d': recent_movements_count,
        })

    @action(detail=False, methods=['get'])
    def forecasting(self, request):
        """
        Compute demand rate over the past `days` (default 30) and forecast needs
        for `horizon` days (default 14), factoring in incoming purchase orders.
        """
        try:
            days = max(1, min(365, int(request.query_params.get('days', 30))))
        except (TypeError, ValueError):
            days = 30
        try:
            horizon = max(1, min(180, int(request.query_params.get('horizon', 14))))
        except (TypeError, ValueError):
            horizon = 14

        since = timezone.now() - timedelta(days=days)

        # Outbound quantities from stock movements ('out', 'sale')
        outbound_movements = (
            StockMovement.objects.filter(
                created_at__gte=since,
                movement_type__in=['out', 'sale'],
            )
            .values('product_id')
            .annotate(total_out=Sum('quantity'))
        )
        movement_out_map = {row['product_id']: row['total_out'] or 0 for row in outbound_movements}

        # Outbound quantities from valid sales (in case a sale didn't emit a StockMovement)
        sales_out = (
            SaleItem.objects.filter(
                sale__created_at__gte=since,
            )
            .exclude(sale__payment_status='cancelled')
            .values('product_id')
            .annotate(total_sold=Sum('quantity'))
        )
        sales_out_map = {row['product_id']: row['total_sold'] or 0 for row in sales_out}

        # Incoming quantities from open purchase orders
        open_po_items = (
            PurchaseOrder.objects.filter(
                is_active=True,
                status__in=['ordered', 'partially_received'],
            )
            .values('items__product_id')
            .annotate(
                ordered=Sum('items__quantity_ordered'),
                received=Sum('items__quantity_received'),
            )
        )
        incoming_map = {}
        for row in open_po_items:
            pid = row['items__product_id']
            if pid:
                incoming_map[pid] = max(0, (row['ordered'] or 0) - (row['received'] or 0))

        results = []
        products_qs = Product.objects.select_related('category').filter(is_active=True).order_by('name')
        for p in products_qs:
            # Use the higher of movement outbound vs sales outbound to avoid double counting
            consumed = max(movement_out_map.get(p.id, 0), sales_out_map.get(p.id, 0))
            avg_daily = round(consumed / days, 2)
            incoming_qty = incoming_map.get(p.id, 0)
            effective_stock = p.stock_quantity + incoming_qty

            if avg_daily > 0:
                days_remaining = round(p.stock_quantity / avg_daily, 1)
            else:
                days_remaining = None

            projected_demand = round(avg_daily * horizon)
            target_stock = max(p.min_stock_level, projected_demand)
            recommended_order = max(0, target_stock - effective_stock)

            if p.stock_quantity == 0:
                risk_level = 'critical'
            elif p.stock_quantity <= p.min_stock_level or (days_remaining is not None and days_remaining <= 7):
                risk_level = 'high'
            elif days_remaining is not None and days_remaining <= horizon:
                risk_level = 'medium'
            else:
                risk_level = 'ok'

            results.append({
                'product_id': str(p.id),
                'product_name': p.name,
                'sku': p.sku,
                'category_name': p.category.name if p.category else 'Uncategorized',
                'current_stock': p.stock_quantity,
                'min_stock_level': p.min_stock_level,
                'max_stock_level': p.max_stock_level,
                'incoming_po_qty': incoming_qty,
                'consumed_period': consumed,
                'avg_daily_demand': avg_daily,
                'days_of_stock_remaining': days_remaining,
                'projected_demand': projected_demand,
                'recommended_order_qty': recommended_order,
                'estimated_reorder_cost': str(self._quantize(Decimal(recommended_order) * p.cost_price)),
                'risk_level': risk_level,
            })

        risk_order = {'critical': 0, 'high': 1, 'medium': 2, 'ok': 3}
        results.sort(key=lambda r: (risk_order.get(r['risk_level'], 4), -(r['recommended_order_qty'])))

        return Response({
            'analysis_days': days,
            'forecast_horizon_days': horizon,
            'items': results,
        })

    @action(detail=False, methods=['get'])
    def warehouse_valuation(self, request):
        warehouses = Warehouse.objects.filter(is_active=True).order_by('name')
        data = []
        for wh in warehouses:
            items = WarehouseStock.objects.filter(warehouse=wh, is_active=True).select_related('product')
            total_units = 0
            cost_value = Decimal('0.00')
            retail_value = Decimal('0.00')
            low_stock_items = 0
            for item in items:
                total_units += item.quantity
                cost_value += Decimal(item.quantity) * item.product.cost_price
                retail_value += Decimal(item.quantity) * item.product.selling_price
                if item.quantity <= item.min_stock_level:
                    low_stock_items += 1
            data.append({
                'id': str(wh.id),
                'name': wh.name,
                'code': wh.code,
                'city': wh.city,
                'capacity': wh.capacity,
                'product_count': items.filter(quantity__gt=0).count(),
                'total_units': total_units,
                'low_stock_items': low_stock_items,
                'cost_value': float(self._quantize(cost_value)),
                'retail_value': float(self._quantize(retail_value)),
            })
        return Response(data)

    @action(detail=False, methods=['get'])
    def supplier_performance(self, request):
        suppliers = Supplier.objects.filter(is_active=True).order_by('name')
        data = []
        for s in suppliers:
            pos = s.purchase_orders.filter(is_active=True)
            total_orders = pos.count()
            received_orders = pos.filter(status='received').count()
            pending_orders = pos.filter(status__in=['draft', 'ordered', 'partially_received']).count()
            total_spent = pos.exclude(status='cancelled').aggregate(total=Sum('total_amount'))['total'] or Decimal('0.00')
            data.append({
                'id': str(s.id),
                'name': s.name,
                'code': s.code,
                'lead_time_days': s.lead_time_days,
                'rating': float(s.rating),
                'total_orders': total_orders,
                'received_orders': received_orders,
                'pending_orders': pending_orders,
                'total_spent': float(self._quantize(total_spent)),
            })
        return Response(data)
