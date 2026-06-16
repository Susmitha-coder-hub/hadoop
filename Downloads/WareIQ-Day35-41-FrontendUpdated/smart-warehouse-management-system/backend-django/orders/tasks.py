from celery import shared_task

from django.utils import timezone

from .models import CycleCountTask, Product
from .services import generate_reorder_purchase_orders


@shared_task
def check_reorder_levels():
    purchase_orders = generate_reorder_purchase_orders()
    return {
        'created_purchase_orders': len(purchase_orders),
        'purchase_order_ids': [purchase_order.id for purchase_order in purchase_orders],
    }


@shared_task
def schedule_daily_cycle_count():
    zones = list(Product.objects.order_by('zone').values_list('zone', flat=True).distinct())
    if not zones:
        return {'created': False, 'reason': 'No zones found'}
    today = timezone.localdate()
    zone = zones[today.toordinal() % len(zones)]
    products = Product.objects.filter(zone=zone)
    expected_counts = {str(product.id): product.quantity for product in products}
    task, created = CycleCountTask.objects.get_or_create(
        zone=zone,
        scheduled_for=today,
        defaults={'expected_counts': expected_counts},
    )
    return {'created': created, 'cycle_count_task_id': task.id, 'zone': zone}
