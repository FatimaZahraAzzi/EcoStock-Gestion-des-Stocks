from decimal import Decimal
from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from apps.inventory.models import Category, Product, StockMovement, Warehouse, WarehouseStock
from apps.suppliers.models import PurchaseOrder, Supplier

User = get_user_model()


class SupplierAndPurchaseOrderAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='buyer',
            email='buyer@ecostock.local',
            password='Password123!',
            role='admin',
        )
        self.client.force_authenticate(user=self.user)
        self.category = Category.objects.create(name='Electronics')
        self.product = Product.objects.create(
            name='Barcode Scanner',
            category=self.category,
            cost_price=Decimal('40.00'),
            selling_price=Decimal('75.00'),
            stock_quantity=2,
            min_stock_level=5,
            max_stock_level=50,
        )
        self.warehouse = Warehouse.objects.create(name='Main Depot', city='Paris', is_default=True)
        self.supplier = Supplier.objects.create(
            name='TechSupply Co',
            phone='0123456789',
            email='sales@techsupply.local',
            lead_time_days=5,
        )

    def test_create_order_and_receive_purchase_order(self):
        create_resp = self.client.post('/api/purchase-orders/', {
            'supplier': str(self.supplier.id),
            'warehouse': str(self.warehouse.id),
            'status': 'draft',
            'notes': 'Restock scanners',
            'items': [
                {
                    'product': str(self.product.id),
                    'quantity_ordered': 10,
                    'unit_cost': '38.00',
                }
            ],
        }, format='json')
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        po_id = create_resp.data['id']
        self.assertEqual(Decimal(create_resp.data['total_amount']), Decimal('380.00'))

        # Mark ordered
        order_resp = self.client.post(f'/api/purchase-orders/{po_id}/mark_ordered/')
        self.assertEqual(order_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(order_resp.data['status'], 'ordered')

        # Receive purchase order
        receive_resp = self.client.post(f'/api/purchase-orders/{po_id}/receive/', {}, format='json')
        self.assertEqual(receive_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(receive_resp.data['status'], 'received')

        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 12)
        ws = WarehouseStock.objects.get(warehouse=self.warehouse, product=self.product)
        self.assertEqual(ws.quantity, 10)
        self.assertTrue(
            StockMovement.objects.filter(
                product=self.product,
                warehouse=self.warehouse,
                movement_type='purchase',
                quantity=10,
            ).exists()
        )
