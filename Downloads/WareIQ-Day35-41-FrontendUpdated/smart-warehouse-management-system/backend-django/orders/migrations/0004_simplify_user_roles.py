from django.db import migrations, models


def migrate_roles_forward(apps, schema_editor):
    WarehouseUser = apps.get_model('orders', 'WarehouseUser')
    WarehouseUser.objects.filter(role__in=['Admin', 'Manager']).update(role='Admin/Manager')
    WarehouseUser.objects.filter(role='Picker').update(role='Staff')


def migrate_roles_backward(apps, schema_editor):
    WarehouseUser = apps.get_model('orders', 'WarehouseUser')
    WarehouseUser.objects.filter(role='Admin/Manager').update(role='Admin')


class Migration(migrations.Migration):

    dependencies = [
        ('orders', '0003_dispatchrecord_invoice_order_order_number_and_more'),
    ]

    operations = [
        migrations.RunPython(migrate_roles_forward, migrate_roles_backward),
        migrations.AlterField(
            model_name='warehouseuser',
            name='role',
            field=models.CharField(choices=[('Admin/Manager', 'Admin/Manager'), ('Staff', 'Staff')], max_length=20),
        ),
    ]
