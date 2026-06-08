import django.db.models.deletion
from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('orders', '0005_dispatchrecord_destination_and_more'),
    ]

    operations = [
        migrations.CreateModel(
            name='ScannerSession',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('session_key', models.CharField(max_length=64, unique=True)),
                ('secret', models.CharField(max_length=96)),
                ('mode', models.CharField(choices=[('receive', 'Receive Stock'), ('pick', 'Pick / Dispatch')], default='receive', max_length=20)),
                ('quantity', models.PositiveIntegerField(default=1)),
                ('order_id', models.PositiveIntegerField(blank=True, null=True)),
                ('is_active', models.BooleanField(default=True)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('last_used_at', models.DateTimeField(blank=True, null=True)),
                ('revoked_at', models.DateTimeField(blank=True, null=True)),
                ('owner', models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, to='orders.warehouseuser')),
            ],
            options={
                'indexes': [models.Index(fields=['session_key', 'is_active'], name='idx_scan_session_active')],
            },
        ),
    ]
