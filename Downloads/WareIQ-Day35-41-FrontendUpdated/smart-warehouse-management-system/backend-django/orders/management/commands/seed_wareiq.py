from datetime import timedelta

from django.contrib.auth.hashers import make_password
from django.core.management.base import BaseCommand
from django.utils import timezone

from orders.models import Customer, CustomerCart, CustomerOrderItem, Order, Product, SalesHistory, Supplier, WarehouseUser


NEW_PRODUCT_CATALOG = {
    24: {
        'name': 'Industrial Safety Helmet',
        'zone': 'A',
        'aisle': 1,
        'row': 1,
        'bin_location': 'A-01-01-A',
        'quantity': 50,
        'reorder_level': 10,
        'unit_price': 850,
        'supplier': 'Krishna Safety Traders',
    },
    25: {
        'name': 'Heavy Duty Packing Tape',
        'zone': 'B',
        'aisle': 2,
        'row': 3,
        'bin_location': 'B-02-03-A',
        'quantity': 200,
        'reorder_level': 40,
        'unit_price': 45,
        'supplier': 'PackMart Supplies',
    },
    26: {
        'name': 'Warehouse Marking Paint',
        'zone': 'C',
        'aisle': 1,
        'row': 2,
        'bin_location': 'C-01-02-B',
        'quantity': 30,
        'reorder_level': 8,
        'unit_price': 320,
        'supplier': 'ColorTech Industries',
    },
    27: {
        'name': 'Stretch Wrap Film Roll',
        'zone': 'B',
        'aisle': 3,
        'row': 1,
        'bin_location': 'B-03-01-A',
        'quantity': 120,
        'reorder_level': 25,
        'unit_price': 180,
        'supplier': 'PackMart Supplies',
    },
    28: {
        'name': 'Barcode Label Printer',
        'zone': 'A',
        'aisle': 2,
        'row': 4,
        'bin_location': 'A-02-04-C',
        'quantity': 5,
        'reorder_level': 2,
        'unit_price': 12500,
        'supplier': 'TechPrint Solutions',
    },
    29: {
        'name': 'Anti-Static Floor Mat',
        'zone': 'D',
        'aisle': 1,
        'row': 1,
        'bin_location': 'D-01-01-A',
        'quantity': 15,
        'reorder_level': 4,
        'unit_price': 2200,
        'supplier': 'SafeZone Products',
    },
    30: {
        'name': 'Forklift Battery Pack',
        'zone': 'E',
        'aisle': 1,
        'row': 2,
        'bin_location': 'E-01-02-A',
        'quantity': 8,
        'reorder_level': 2,
        'unit_price': 18000,
        'supplier': 'PowerCell India',
    },
    31: {
        'name': 'Thermal Receipt Paper',
        'zone': 'B',
        'aisle': 4,
        'row': 2,
        'bin_location': 'B-04-02-B',
        'quantity': 300,
        'reorder_level': 60,
        'unit_price': 22,
        'supplier': 'TechPrint Solutions',
    },
    32: {
        'name': 'Pallet Jack Manual',
        'zone': 'E',
        'aisle': 2,
        'row': 1,
        'bin_location': 'E-02-01-A',
        'quantity': 6,
        'reorder_level': 2,
        'unit_price': 8500,
        'supplier': 'LiftMech Equipments',
    },
    33: {
        'name': 'Chemical Resistant Gloves',
        'zone': 'A',
        'aisle': 3,
        'row': 3,
        'bin_location': 'A-03-03-B',
        'quantity': 80,
        'reorder_level': 20,
        'unit_price': 185,
        'supplier': 'Krishna Safety Traders',
    },
}


class Command(BaseCommand):
    help = 'Seed WareIQ users, suppliers, products, and sales history for local testing.'

    def handle(self, *args, **options):
        users = [
            ('Admin Manager User', 'admin@wareiq.test', 'Admin/Manager'),
            ('Manager User', 'manager@wareiq.test', 'Admin/Manager'),
            ('Staff User', 'staff@wareiq.test', 'Staff'),
            ('Surya Kiran', 'surya@wareiq.test', 'Admin/Manager'),
        ]
        for name, email, role in users:
            WarehouseUser.objects.update_or_create(
                email=email,
                defaults={'name': name, 'role': role, 'password_hash': make_password('wareiq123')},
            )

        customer, _ = Customer.objects.update_or_create(
            email='customer@wareiq.test',
            defaults={
                'name': 'Demo Customer',
                'phone': '8888888888',
                'billing_address': 'Demo Customer Billing Address, Hyderabad',
                'shipping_address': 'Demo Customer Shipping Address, Hyderabad',
                'city': 'Hyderabad',
                'state': 'Telangana',
                'postal_code': '500001',
            },
        )
        WarehouseUser.objects.update_or_create(
            email='customer@wareiq.test',
            defaults={
                'name': 'Demo Customer',
                'role': WarehouseUser.ROLE_CUSTOMER,
                'customer': customer,
                'password_hash': make_password('wareiq123'),
            },
        )
        CustomerCart.objects.get_or_create(customer=customer)

        supplier, _ = Supplier.objects.update_or_create(
            name='Default WareIQ Supplier',
            defaults={'email': 'supplier@wareiq.test', 'phone': '9999999999', 'on_time_delivery_rate': 92, 'fill_rate': 95},
        )

        zones = ['A', 'B', 'C', 'Cold']
        for index in range(1, 34):
            catalog_item = NEW_PRODUCT_CATALOG.get(index)
            product_supplier = supplier
            if catalog_item:
                product_supplier, _ = Supplier.objects.update_or_create(
                    name=catalog_item['supplier'],
                    defaults={'email': '', 'phone': '', 'on_time_delivery_rate': 90, 'fill_rate': 95},
                )

            product, _ = Product.objects.update_or_create(
                sku=f'WIQ-{index:03d}',
                defaults={
                    'name': catalog_item['name'] if catalog_item else f'Warehouse Item {index}',
                    'barcode': f'890000000{index:03d}',
                    'bin_location': catalog_item['bin_location'] if catalog_item else f'{zones[index % len(zones)]}-{index % 8 + 1:02d}-{index % 5 + 1:02d}',
                    'zone': catalog_item['zone'] if catalog_item else zones[index % len(zones)],
                    'aisle': catalog_item['aisle'] if catalog_item else index % 8 + 1,
                    'row': catalog_item['row'] if catalog_item else index % 5 + 1,
                    'quantity': catalog_item['quantity'] if catalog_item else 20 + index,
                    'reorder_level': catalog_item['reorder_level'] if catalog_item else 12,
                    'unit_price': catalog_item['unit_price'] if catalog_item else 50 + index,
                    'supplier': product_supplier,
                },
            )
            for day in range(1, 31):
                SalesHistory.objects.update_or_create(
                    product=product,
                    sold_on=timezone.localdate() - timedelta(days=day),
                    defaults={'sold_quantity': (index + day) % 7 + 1},
                )

        sample_product = Product.objects.filter(sku='WIQ-025').first() or Product.objects.order_by('sku').first()
        if sample_product:
            order, _ = Order.objects.update_or_create(
                order_number='CUS-DEMO-001',
                defaults={
                    'customer': customer,
                    'customer_name': customer.name,
                    'product_name': sample_product.name,
                    'quantity': 2,
                    'total_items': 2,
                    'shipping_address': customer.shipping_address,
                    'pick_list': [{'product_id': sample_product.id, 'quantity': 2, 'sku': sample_product.sku, 'name': sample_product.name}],
                },
            )
            CustomerOrderItem.objects.update_or_create(
                order=order,
                product=sample_product,
                defaults={
                    'quantity': 2,
                    'unit_price': sample_product.unit_price,
                    'line_total': sample_product.unit_price * 2,
                },
            )

        self.stdout.write(self.style.SUCCESS('Seeded WareIQ backend demo data. Default password: wareiq123'))
