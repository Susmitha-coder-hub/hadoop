from decimal import Decimal

from django.db import migrations


NEW_PRODUCT_CATALOG = [
    {
        'name': 'Industrial Safety Helmet',
        'sku': 'WIQ-024',
        'barcode': '890000000024',
        'bin_location': 'A-01-01-A',
        'zone': 'A',
        'aisle': 1,
        'row': 1,
        'quantity': 50,
        'reorder_level': 10,
        'unit_price': Decimal('850'),
        'supplier': 'Krishna Safety Traders',
    },
    {
        'name': 'Heavy Duty Packing Tape',
        'sku': 'WIQ-025',
        'barcode': '890000000025',
        'bin_location': 'B-02-03-A',
        'zone': 'B',
        'aisle': 2,
        'row': 3,
        'quantity': 200,
        'reorder_level': 40,
        'unit_price': Decimal('45'),
        'supplier': 'PackMart Supplies',
    },
    {
        'name': 'Warehouse Marking Paint',
        'sku': 'WIQ-026',
        'barcode': '890000000026',
        'bin_location': 'C-01-02-B',
        'zone': 'C',
        'aisle': 1,
        'row': 2,
        'quantity': 30,
        'reorder_level': 8,
        'unit_price': Decimal('320'),
        'supplier': 'ColorTech Industries',
    },
    {
        'name': 'Stretch Wrap Film Roll',
        'sku': 'WIQ-027',
        'barcode': '890000000027',
        'bin_location': 'B-03-01-A',
        'zone': 'B',
        'aisle': 3,
        'row': 1,
        'quantity': 120,
        'reorder_level': 25,
        'unit_price': Decimal('180'),
        'supplier': 'PackMart Supplies',
    },
    {
        'name': 'Barcode Label Printer',
        'sku': 'WIQ-028',
        'barcode': '890000000028',
        'bin_location': 'A-02-04-C',
        'zone': 'A',
        'aisle': 2,
        'row': 4,
        'quantity': 5,
        'reorder_level': 2,
        'unit_price': Decimal('12500'),
        'supplier': 'TechPrint Solutions',
    },
    {
        'name': 'Anti-Static Floor Mat',
        'sku': 'WIQ-029',
        'barcode': '890000000029',
        'bin_location': 'D-01-01-A',
        'zone': 'D',
        'aisle': 1,
        'row': 1,
        'quantity': 15,
        'reorder_level': 4,
        'unit_price': Decimal('2200'),
        'supplier': 'SafeZone Products',
    },
    {
        'name': 'Forklift Battery Pack',
        'sku': 'WIQ-030',
        'barcode': '890000000030',
        'bin_location': 'E-01-02-A',
        'zone': 'E',
        'aisle': 1,
        'row': 2,
        'quantity': 8,
        'reorder_level': 2,
        'unit_price': Decimal('18000'),
        'supplier': 'PowerCell India',
    },
    {
        'name': 'Thermal Receipt Paper',
        'sku': 'WIQ-031',
        'barcode': '890000000031',
        'bin_location': 'B-04-02-B',
        'zone': 'B',
        'aisle': 4,
        'row': 2,
        'quantity': 300,
        'reorder_level': 60,
        'unit_price': Decimal('22'),
        'supplier': 'TechPrint Solutions',
    },
    {
        'name': 'Pallet Jack Manual',
        'sku': 'WIQ-032',
        'barcode': '890000000032',
        'bin_location': 'E-02-01-A',
        'zone': 'E',
        'aisle': 2,
        'row': 1,
        'quantity': 6,
        'reorder_level': 2,
        'unit_price': Decimal('8500'),
        'supplier': 'LiftMech Equipments',
    },
    {
        'name': 'Chemical Resistant Gloves',
        'sku': 'WIQ-033',
        'barcode': '890000000033',
        'bin_location': 'A-03-03-B',
        'zone': 'A',
        'aisle': 3,
        'row': 3,
        'quantity': 80,
        'reorder_level': 20,
        'unit_price': Decimal('185'),
        'supplier': 'Krishna Safety Traders',
    },
]


def apply_new_product_catalog(apps, schema_editor):
    Product = apps.get_model('orders', 'Product')
    Supplier = apps.get_model('orders', 'Supplier')

    for item in NEW_PRODUCT_CATALOG:
        supplier, _ = Supplier.objects.update_or_create(
            name=item['supplier'],
            defaults={'email': '', 'phone': '', 'on_time_delivery_rate': 90, 'fill_rate': 95},
        )
        defaults = {key: value for key, value in item.items() if key not in ['sku', 'supplier']}
        defaults['supplier'] = supplier
        Product.objects.update_or_create(sku=item['sku'], defaults=defaults)


class Migration(migrations.Migration):

    dependencies = [
        ('orders', '0006_scannersession'),
    ]

    operations = [
        migrations.RunPython(apply_new_product_catalog, migrations.RunPython.noop),
    ]
