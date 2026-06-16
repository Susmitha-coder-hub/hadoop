from datetime import timedelta

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from .authentication import make_token
from .models import CycleCountTask, Order, Product, PurchaseOrder, PurchaseOrderItem, StockLog, Supplier, SupplierShipment, SupplierShipmentItem, WarehouseUser
from .models import Customer, CustomerOrderItem, CustomerReturnRequest, CycleCountTask, Invoice, Order, Product, PurchaseOrder, StockLog, Supplier, WarehouseUser
from .services import (
    apply_stock_change,
    forecast_for_product,
    generate_reorder_purchase_orders,
    optimize_pick_route,
    stockout_prediction_for_product,
)


class WareIQServiceTests(TestCase):
    def setUp(self):
        self.product_a = Product.objects.create(
            name='Item A',
            sku='A-001',
            barcode='BAR-A',
            bin_location='A-01-01',
            zone='A',
            aisle=1,
            row=1,
            quantity=10,
            reorder_level=5,
        )
        self.product_b = Product.objects.create(
            name='Item B',
            sku='B-001',
            barcode='BAR-B',
            bin_location='A-02-02',
            zone='A',
            aisle=2,
            row=2,
            quantity=4,
            reorder_level=5,
        )

    def test_stock_change_updates_product_and_logs_event(self):
        log = apply_stock_change(self.product_a, -3, StockLog.ACTION_OUT)
        self.product_a.refresh_from_db()

        self.assertEqual(self.product_a.quantity, 7)
        self.assertEqual(log.quantity_change, -3)

    def test_stock_change_rejects_negative_inventory(self):
        with self.assertRaises(ValueError):
            apply_stock_change(self.product_b, -10, StockLog.ACTION_OUT)

    def test_pick_route_returns_nearest_first_from_dispatch(self):
        route, distance = optimize_pick_route([self.product_b, self.product_a])

        self.assertEqual(route[0]['product_id'], self.product_a.id)
        self.assertGreater(distance, 0)

    def test_forecast_returns_reorder_recommendation_shape(self):
        forecast = forecast_for_product(self.product_b)

        self.assertEqual(forecast['product_id'], self.product_b.id)
        self.assertGreaterEqual(forecast['reorder_recommendation'], 0)

    def test_stockout_prediction_uses_stock_logs(self):
        for days_ago in range(1, 10):
            StockLog.objects.create(
                product=self.product_a,
                action=StockLog.ACTION_OUT,
                quantity_change=-2,
                timestamp=timezone.now() - timedelta(days=days_ago),
            )

        prediction = stockout_prediction_for_product(self.product_a)

        self.assertEqual(prediction['product_id'], self.product_a.id)
        self.assertGreaterEqual(prediction['predicted_daily_sales'], 0)

    def test_generate_reorder_purchase_orders_creates_draft(self):
        created = generate_reorder_purchase_orders()

        self.assertEqual(len(created), 1)
        self.assertEqual(created[0].product_id, self.product_b.id)


class WareIQApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = WarehouseUser.objects.create(
            name='Admin',
            email='admin@example.com',
            password_hash='unused',
            role=WarehouseUser.ROLE_ADMIN_MANAGER,
        )
        self.staff = WarehouseUser.objects.create(
            name='Staff',
            email='staff@example.com',
            password_hash='unused',
            role=WarehouseUser.ROLE_STAFF,
        )
        self.customer = Customer.objects.create(
            name='Customer One',
            email='customer@example.com',
            shipping_address='Customer shipping address',
        )
        self.other_customer = Customer.objects.create(
            name='Customer Two',
            email='customer2@example.com',
            shipping_address='Other address',
        )
        self.customer_user = WarehouseUser.objects.create(
            name='Customer User',
            email='customer-user@example.com',
            password_hash='unused',
            role=WarehouseUser.ROLE_CUSTOMER,
            customer=self.customer,
        )
        self.product = Product.objects.create(
            name='Scanner Item',
            sku='SCAN-001',
            barcode='SCAN-BAR',
            bin_location='A-01-01',
            zone='A',
            aisle=1,
            row=1,
            quantity=8,
            reorder_level=3,
        )
        self.product_two = Product.objects.create(
            name='Dispatch Item',
            sku='DISP-001',
            barcode='DISP-BAR',
            bin_location='A-01-02',
            zone='A',
            aisle=1,
            row=2,
            quantity=10,
            reorder_level=3,
            unit_price=25,
        )

    def authenticate(self, user):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {make_token(user)}')

    def test_barcode_confirmation_deducts_stock(self):
        self.authenticate(self.staff)

        response = self.client.post(
            '/api/products/barcode/SCAN-BAR/',
            {'confirm_pick': True},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        self.product.refresh_from_db()
        self.assertEqual(self.product.quantity, 7)
        self.assertEqual(StockLog.objects.filter(action=StockLog.ACTION_SCAN_PICK).count(), 1)

    def test_admin_can_approve_purchase_order(self):
        self.authenticate(self.admin)
        purchase_order = PurchaseOrder.objects.create(product=self.product, quantity=10)

        response = self.client.patch(f'/api/purchase-orders/{purchase_order.id}/approve/')

        self.assertEqual(response.status_code, 200)
        purchase_order.refresh_from_db()
        self.assertEqual(purchase_order.status, PurchaseOrder.STATUS_APPROVED)
        self.assertEqual(purchase_order.approved_by_id, self.admin.id)

    def test_duplicate_order_number_is_rejected(self):
        self.authenticate(self.admin)
        Order.objects.create(order_number='ORD-001', customer_name='One')

        response = self.client.post('/api/orders/', {'order_number': 'ORD-001', 'customer_name': 'Two'}, format='json')

        self.assertEqual(response.status_code, 400)

    def test_stockout_calendar_endpoint_returns_prediction(self):
        self.authenticate(self.admin)

        response = self.client.get('/api/forecast/stockout-calendar/')

        self.assertEqual(response.status_code, 200)
        self.assertIn(self.product.id, [item['product_id'] for item in response.data])

    def test_order_status_endpoint_updates_status(self):
        self.authenticate(self.admin)
        order = Order.objects.create(order_number='ORD-STAT', customer_name='Status Customer')

        response = self.client.patch(f'/api/orders/{order.id}/status/', {'status': Order.STATUS_PACKED}, format='json')

        self.assertEqual(response.status_code, 200)
        order.refresh_from_db()
        self.assertEqual(order.status, Order.STATUS_PACKED)

    def test_dispatch_endpoint_generates_invoice_and_deducts_stock(self):
        self.authenticate(self.staff)
        order = Order.objects.create(
            order_number='ORD-DISP',
            customer_name='Dispatch Customer',
            pick_list=[{'product_id': self.product_two.id, 'quantity': 2}],
            total_items=2,
        )

        response = self.client.post('/api/dispatch/', {'order_id': order.id, 'tax_rate': '5.00'}, format='json')

        self.assertEqual(response.status_code, 201)
        self.product_two.refresh_from_db()
        order.refresh_from_db()
        self.assertEqual(self.product_two.quantity, 8)
        self.assertEqual(order.status, Order.STATUS_DISPATCHED)
        self.assertTrue(response.data['invoice']['pdf_path'])
        self.assertTrue(response.data['dispatch']['dispatch_slip_path'])

    def test_accounting_exports_return_csv(self):
        self.authenticate(self.admin)

        response = self.client.get('/api/export/stock-valuation/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response['Content-Type'], 'text/csv')

    def test_supplier_performance_endpoint_returns_score(self):
        self.authenticate(self.admin)
        supplier = Supplier.objects.create(name='Metrics Supplier')
        self.product.supplier = supplier
        self.product.save(update_fields=['supplier'])
        PurchaseOrder.objects.create(product=self.product, supplier=supplier, quantity=10)

        response = self.client.get('/api/suppliers/performance/')

        self.assertEqual(response.status_code, 200)
        supplier_data = next((item for item in response.data if item['supplier_id'] == supplier.id), None)
        self.assertIsNotNone(supplier_data)
        self.assertEqual(supplier_data['supplier_id'], supplier.id)

    def test_cycle_count_scan_flags_discrepancy(self):
        self.authenticate(self.staff)
        task = CycleCountTask.objects.create(
            zone='A',
            scheduled_for='2026-05-11',
            expected_counts={str(self.product.id): self.product.quantity},
        )

        response = self.client.post(
            f'/api/cycle-counts/{task.id}/scan/',
            {'product_id': self.product.id, 'counted_quantity': 999},
            format='json',
        )

        self.assertEqual(response.status_code, 200)
        task.refresh_from_db()
        self.assertEqual(task.status, CycleCountTask.STATUS_DISCREPANCY)

<<<<<<< HEAD

class WareIQSupplierTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.manager = WarehouseUser.objects.create(
            name='Manager',
            email='manager@example.com',
            password_hash='unused',
            role=WarehouseUser.ROLE_ADMIN_MANAGER,
        )
        self.staff = WarehouseUser.objects.create(
            name='Staff User',
            email='staffuser@example.com',
            password_hash='unused',
            role=WarehouseUser.ROLE_STAFF,
        )
        self.supplier_a = Supplier.objects.create(name='Supplier A')
        self.supplier_b = Supplier.objects.create(name='Supplier B')
        
        self.supplier_user_a = WarehouseUser.objects.create(
            name='Supplier User A',
            email='supplier_a@example.com',
            password_hash='unused',
            role=WarehouseUser.ROLE_SUPPLIER,
            supplier=self.supplier_a,
        )
        self.supplier_user_b = WarehouseUser.objects.create(
            name='Supplier User B',
            email='supplier_b@example.com',
            password_hash='unused',
            role=WarehouseUser.ROLE_SUPPLIER,
            supplier=self.supplier_b,
        )
        
        self.product_a = Product.objects.create(
            name='Product A',
            sku='PA-001',
            barcode='BAR-PA',
            bin_location='A-01-01',
            zone='A',
            aisle=1,
            row=1,
            quantity=10,
            reorder_level=5,
            supplier=self.supplier_a,
            unit_price=100.0,
        )
        self.product_b = Product.objects.create(
            name='Product B',
            sku='PB-001',
            barcode='BAR-PB',
            bin_location='A-01-02',
            zone='A',
            aisle=1,
            row=2,
            quantity=15,
            reorder_level=5,
            supplier=self.supplier_b,
            unit_price=150.0,
        )

    def authenticate(self, user):
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {make_token(user)}')

    def test_single_product_po_sync(self):
        po = PurchaseOrder.objects.create(
            product=self.product_a,
            quantity=25,
            supplier=self.supplier_a,
        )
        self.assertIsNotNone(po.order_number)
        
        po_item = po.items.first()
        self.assertIsNotNone(po_item)
        self.assertEqual(po_item.product, self.product_a)
        self.assertEqual(po_item.quantity, 25)

    def test_manager_send_po_to_supplier(self):
        self.authenticate(self.manager)
        po = PurchaseOrder.objects.create(
            product=self.product_a,
            quantity=25,
            supplier=self.supplier_a,
        )
        response = self.client.post(f'/api/purchase-orders/{po.id}/send-to-supplier/')
        self.assertEqual(response.status_code, 200)
        po.refresh_from_db()
        self.assertEqual(po.status, 'Sent')

    def test_supplier_portal_po_scoping(self):
        po_a = PurchaseOrder.objects.create(
            product=self.product_a,
            quantity=25,
            supplier=self.supplier_a,
            status='Sent',
        )
        
        self.authenticate(self.supplier_user_b)
        response = self.client.get('/api/supplier/portal/purchase-orders/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 0)

        response = self.client.get(f'/api/supplier/portal/purchase-orders/{po_a.id}/')
        self.assertEqual(response.status_code, 404)

        self.authenticate(self.supplier_user_a)
        response = self.client.get('/api/supplier/portal/purchase-orders/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['id'], po_a.id)

    def test_supplier_accept_reject_and_shipment_creation(self):
        po = PurchaseOrder.objects.create(
            product=self.product_a,
            quantity=10,
            supplier=self.supplier_a,
            status='Sent',
        )
        
        self.authenticate(self.supplier_user_a)
        response = self.client.post(f'/api/supplier/portal/purchase-orders/{po.id}/accept/')
        self.assertEqual(response.status_code, 200)
        po.refresh_from_db()
        self.assertEqual(po.status, 'Accepted')

        response = self.client.post(
            f'/api/supplier/portal/purchase-orders/{po.id}/shipments/',
            {
                'carrier': 'DHL',
                'tracking_number': 'TRK123',
                'items': [{'product_id': self.product_a.id, 'expected_quantity': 10}],
            },
            format='json',
        )
        self.assertEqual(response.status_code, 201)
        shipment_code = response.data['shipment_code']
        self.assertIsNotNone(shipment_code)

        response = self.client.patch(
            f'/api/supplier/portal/shipments/{shipment_code}/dispatch/',
            {'tracking_number': 'TRK123-DISPATCHED'},
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        
        po.refresh_from_db()
        self.assertEqual(po.status, 'Shipped')

    def test_warehouse_receiving_flow_and_scans(self):
        po = PurchaseOrder.objects.create(
            product=self.product_a,
            quantity=10,
            supplier=self.supplier_a,
            status='Accepted',
        )
        
        self.authenticate(self.supplier_user_a)
        response = self.client.post(
            f'/api/supplier/portal/purchase-orders/{po.id}/shipments/',
            {
                'items': [{'product_id': self.product_a.id, 'expected_quantity': 10}],
            },
            format='json',
        )
        shipment_code = response.data['shipment_code']

        self.client.patch(f'/api/supplier/portal/shipments/{shipment_code}/dispatch/')

        self.authenticate(self.staff)
        response = self.client.get(f'/api/products/barcode/{shipment_code}/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['type'], 'shipment')
        self.assertEqual(response.data['shipment']['shipment_code'], shipment_code)

        response = self.client.post(
            f'/api/supplier-shipments/{shipment_code}/receive/',
            {
                'items': [{'product_id': self.product_a.id, 'quantity': 6}],
            },
            format='json',
        )
        self.assertEqual(response.status_code, 200)

        self.product_a.refresh_from_db()
        self.assertEqual(self.product_a.quantity, 16)

        po.refresh_from_db()
        self.assertEqual(po.status, 'Partially Received')

        log = StockLog.objects.filter(product=self.product_a, action=StockLog.ACTION_IN).first()
        self.assertIsNotNone(log)
        self.assertEqual(log.quantity_change, 6)
        self.assertIn(shipment_code, log.note)

        response = self.client.post(
            f'/api/supplier-shipments/{shipment_code}/receive/',
            {
                'items': [{'product_id': self.product_a.id, 'quantity': 4}],
            },
            format='json',
        )
        self.assertEqual(response.status_code, 200)
        
        po.refresh_from_db()
        self.assertEqual(po.status, 'Received')
=======
    def test_customer_catalogue_hides_internal_fields(self):
        self.authenticate(self.customer_user)

        response = self.client.get('/api/customer/portal/catalogue/')

        self.assertEqual(response.status_code, 200)
        self.assertNotIn('bin_location', response.data[0])
        self.assertIn('available_quantity', response.data[0])

    def test_customer_can_place_order_without_reducing_stock(self):
        self.authenticate(self.customer_user)

        response = self.client.post(
            '/api/customer/portal/orders/',
            {'items': [{'product_id': self.product_two.id, 'quantity': 2}]},
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        self.product_two.refresh_from_db()
        self.assertEqual(self.product_two.quantity, 10)
        self.assertEqual(Order.objects.get(id=response.data['id']).customer_id, self.customer.id)
        self.assertEqual(CustomerOrderItem.objects.filter(order_id=response.data['id']).count(), 1)

    def test_customer_order_rejects_quantity_above_stock(self):
        self.authenticate(self.customer_user)

        response = self.client.post(
            '/api/customer/portal/orders/',
            {'items': [{'product_id': self.product_two.id, 'quantity': 999}]},
            format='json',
        )

        self.assertEqual(response.status_code, 400)

    def test_customer_cannot_access_other_customer_order(self):
        self.authenticate(self.customer_user)
        order = Order.objects.create(order_number='CUS-OTHER', customer=self.other_customer, customer_name='Other')

        response = self.client.get(f'/api/customer/portal/orders/{order.id}/')

        self.assertEqual(response.status_code, 404)

    def test_customer_can_see_own_invoice_only(self):
        self.authenticate(self.customer_user)
        own_order = Order.objects.create(order_number='CUS-INV-OWN', customer=self.customer, customer_name='Customer One')
        other_order = Order.objects.create(order_number='CUS-INV-OTHER', customer=self.other_customer, customer_name='Customer Two')
        own_invoice = Invoice.objects.create(order=own_order, invoice_number='INV-CUS-OWN', total_amount=10)
        Invoice.objects.create(order=other_order, invoice_number='INV-CUS-OTHER', total_amount=20)

        response = self.client.get('/api/customer/portal/invoices/')

        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['id'] for item in response.data], [own_invoice.id])

    def test_customer_can_request_return_for_own_dispatched_order(self):
        self.authenticate(self.customer_user)
        order = Order.objects.create(
            order_number='CUS-RETURN',
            customer=self.customer,
            customer_name='Customer One',
            status=Order.STATUS_DISPATCHED,
        )
        CustomerOrderItem.objects.create(
            order=order,
            product=self.product_two,
            quantity=2,
            unit_price=self.product_two.unit_price,
            line_total=self.product_two.unit_price * 2,
        )

        response = self.client.post(
            '/api/customer/portal/returns/',
            {'order_id': order.id, 'product_id': self.product_two.id, 'quantity': 1, 'reason': 'Damaged'},
            format='json',
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(CustomerReturnRequest.objects.filter(customer=self.customer).count(), 1)
>>>>>>> 1d468f1ce2cda62ebf8089ff68123ca53278a6ca
