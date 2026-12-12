from decimal import Decimal
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.inventory.models import Category, Product, StockMovement, Warehouse, WarehouseStock

User = get_user_model()


class WarehouseAndStockMovementAPITest(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='tester',
            email='tester@ecostock.local',
            password='Password123!',
            role='admin',
        )
        self.client.force_authenticate(user=self.user)
        self.category = Category.objects.create(name='Beverages')
        self.product = Product.objects.create(
            name='Espresso Beans',
            category=self.category,
            cost_price=Decimal('5.00'),
            selling_price=Decimal('12.00'),
            stock_quantity=0,
            min_stock_level=5,
            max_stock_level=100,
        )
        self.wh_main = Warehouse.objects.create(name='Central Warehouse', city='Paris', is_default=True)
        self.wh_secondary = Warehouse.objects.create(name='Lyon Hub', city='Lyon')

    def test_stock_in_out_and_transfer(self):
        # Stock in to main warehouse
        resp_in = self.client.post('/api/stock-movements/', {
            'product': str(self.product.id),
            'warehouse': str(self.wh_main.id),
            'movement_type': 'in',
            'quantity': 30,
            'reference': 'INIT-001',
            'notes': 'Initial stock receipt',
        }, format='json')
        self.assertEqual(resp_in.status_code, status.HTTP_201_CREATED)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 30)
        ws_main = WarehouseStock.objects.get(warehouse=self.wh_main, product=self.product)
        self.assertEqual(ws_main.quantity, 30)

        # Transfer 12 units from main to secondary warehouse
        resp_transfer = self.client.post('/api/stock-movements/', {
            'product': str(self.product.id),
            'warehouse': str(self.wh_main.id),
            'destination_warehouse': str(self.wh_secondary.id),
            'movement_type': 'transfer',
            'quantity': 12,
            'reference': 'TR-001',
        }, format='json')
        self.assertEqual(resp_transfer.status_code, status.HTTP_201_CREATED)
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 30)
        ws_main.refresh_from_db()
        ws_sec = WarehouseStock.objects.get(warehouse=self.wh_secondary, product=self.product)
        self.assertEqual(ws_main.quantity, 18)
        self.assertEqual(ws_sec.quantity, 12)

        # Stock out from secondary warehouse
        resp_out = self.client.post('/api/stock-movements/', {
            'product': str(self.product.id),
            'warehouse': str(self.wh_secondary.id),
            'movement_type': 'out',
            'quantity': 4,
            'reference': 'OUT-001',
        }, format='json')
        self.assertEqual(resp_out.status_code, status.HTTP_201_CREATED)
        self.product.refresh_from_db()
        ws_sec.refresh_from_db()
        self.assertEqual(self.product.stock_quantity, 26)
        self.assertEqual(ws_sec.quantity, 8)
        self.assertEqual(StockMovement.objects.count(), 3)

    def test_supply_chain_forecasting_and_summary(self):
        self.client.post('/api/stock-movements/', {
            'product': str(self.product.id),
            'warehouse': str(self.wh_main.id),
            'movement_type': 'in',
            'quantity': 10,
        }, format='json')
        self.client.post('/api/stock-movements/', {
            'product': str(self.product.id),
            'warehouse': str(self.wh_main.id),
            'movement_type': 'out',
            'quantity': 6,
        }, format='json')

        summary_resp = self.client.get('/api/supply-chain/summary/')
        self.assertEqual(summary_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(summary_resp.data['total_products'], 1)
        self.assertEqual(summary_resp.data['total_units'], 4)
        self.assertEqual(summary_resp.data['active_warehouses'], 2)

        forecast_resp = self.client.get('/api/supply-chain/forecasting/?days=30&horizon=14')
        self.assertEqual(forecast_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(forecast_resp.data['items']), 1)
        item = forecast_resp.data['items'][0]
        self.assertEqual(item['current_stock'], 4)
        self.assertEqual(item['consumed_period'], 6)
        self.assertEqual(item['risk_level'], 'high')
