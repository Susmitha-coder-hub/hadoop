from django.db import migrations
from django.contrib.auth.hashers import make_password
from django.utils import timezone
from datetime import timedelta

def seed_supplier_data(apps, schema_editor):
    WarehouseUser = apps.get_model('orders', 'WarehouseUser')
    Supplier = apps.get_model('orders', 'Supplier')
    Product = apps.get_model('orders', 'Product')
    PurchaseOrder = apps.get_model('orders', 'PurchaseOrder')
    PurchaseOrderItem = apps.get_model('orders', 'PurchaseOrderItem')
    SupplierShipment = apps.get_model('orders', 'SupplierShipment')
    SupplierShipmentItem = apps.get_model('orders', 'SupplierShipmentItem')

    # Get or create suppliers
    packmart, _ = Supplier.objects.get_or_create(
        name='PackMart Supplies',
        defaults={'email': 'contact@packmart.test', 'phone': '1234567890'}
    )
    krishna, _ = Supplier.objects.get_or_create(
        name='Krishna Safety Traders',
        defaults={'email': 'contact@krishna.test', 'phone': '0987654321'}
    )

    # Seed Supplier Users
    WarehouseUser.objects.update_or_create(
        email='packmart@wareiq.test',
        defaults={
            'name': 'PackMart Manager',
            'password_hash': make_password('wareiq123'),
            'role': 'Supplier',
            'supplier': packmart,
        }
    )
    WarehouseUser.objects.update_or_create(
        email='krishna@wareiq.test',
        defaults={
            'name': 'Krishna Manager',
            'password_hash': make_password('wareiq123'),
            'role': 'Supplier',
            'supplier': krishna,
        }
    )

    # Let's check some products for PackMart
    packmart_products = list(Product.objects.filter(supplier=packmart))
    if not packmart_products:
        # Fallback to any products if supplier relationship was not populated
        packmart_products = list(Product.objects.all()[:2])

    if packmart_products:
        # Create a purchase order
        po = PurchaseOrder.objects.create(
            supplier=packmart,
            status='Sent',
            wanted_date=timezone.localdate() + timedelta(days=5),
            order_number='PO-2026-0001',
        )
        
        # Create purchase order items
        po_item1 = PurchaseOrderItem.objects.create(
            purchase_order=po,
            product=packmart_products[0],
            quantity=50,
            unit_price=packmart_products[0].unit_price,
            received_quantity=0,
        )
        
        # Create a dispatched SupplierShipment with items for local testing
        shipment = SupplierShipment.objects.create(
            purchase_order=po,
            supplier=packmart,
            status='Dispatched',
            tracking_number='TRK-PACK-100',
            carrier='BlueDart',
            dispatched_at=timezone.now(),
            expected_delivery_date=timezone.localdate() + timedelta(days=3),
            shipment_code='ASN-2026-00001',
            shipment_qr_value='ASN-2026-00001',
        )
        
        SupplierShipmentItem.objects.create(
            shipment=shipment,
            product=packmart_products[0],
            expected_quantity=50,
            received_quantity=0,
        )

def remove_supplier_data(apps, schema_editor):
    WarehouseUser = apps.get_model('orders', 'WarehouseUser')
    PurchaseOrder = apps.get_model('orders', 'PurchaseOrder')
    SupplierShipment = apps.get_model('orders', 'SupplierShipment')
    
    WarehouseUser.objects.filter(email__in=['packmart@wareiq.test', 'krishna@wareiq.test']).delete()
    PurchaseOrder.objects.filter(order_number='PO-2026-0001').delete()
    SupplierShipment.objects.filter(shipment_code='ASN-2026-00001').delete()

class Migration(migrations.Migration):
    dependencies = [
        ('orders', '0009_purchaseorder_order_number_purchaseorder_wanted_date_and_more'),
    ]
    operations = [
        migrations.RunPython(seed_supplier_data, remove_supplier_data),
    ]
