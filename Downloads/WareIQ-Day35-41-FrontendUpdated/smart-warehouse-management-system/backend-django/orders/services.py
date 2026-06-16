from collections import defaultdict
from datetime import timedelta
from math import sqrt
from pathlib import Path

import numpy as np
from django.conf import settings
from django.db.models import Count, F, Max, Q, Sum
from sklearn.linear_model import LinearRegression
from django.utils import timezone
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas

from .models import DispatchRecord, Invoice, Order, Product, PurchaseOrder, SalesHistory, StockLog, Supplier


DISPATCH_POINT = (0, 0)


def optimize_pick_route(products):
    remaining = [
        {
            'product_id': product.id,
            'sku': product.sku,
            'name': product.name,
            'bin_location': product.bin_location,
            'zone': product.zone,
            'aisle': product.aisle,
            'row': product.row,
            'coordinates': (product.aisle, product.row),
        }
        for product in products
    ]
    route = []
    current = DISPATCH_POINT
    distance = 0.0

    while remaining:
        next_item = min(
            remaining,
            key=lambda item: _distance(current, item['coordinates']),
        )
        distance += _distance(current, next_item['coordinates'])
        current = next_item['coordinates']
        route.append(next_item)
        remaining.remove(next_item)

    distance += _distance(current, DISPATCH_POINT)
    return route, round(distance, 2)


def forecast_for_product(product, today=None):
    today = today or timezone.localdate()
    start = today - timedelta(days=30)
    rows = (
        SalesHistory.objects
        .filter(product=product, sold_on__gte=start, sold_on__lte=today)
        .values('sold_on')
        .annotate(total=Sum('sold_quantity'))
        .order_by('sold_on')
    )

    daily_sales = defaultdict(int)
    for row in rows:
        daily_sales[row['sold_on']] = row['total'] or 0

    series = [daily_sales[start + timedelta(days=offset)] for offset in range(31)]
    recent_7 = series[-7:]
    recent_14 = series[-14:]
    average_7 = sum(recent_7) / 7
    average_14 = sum(recent_14) / 14
    weighted_daily_demand = (average_7 * 0.65) + (average_14 * 0.35)

    confidence = min(0.95, 0.45 + (len([value for value in series if value > 0]) / 30))
    forecast_7 = round(weighted_daily_demand * 7)
    forecast_14 = round(weighted_daily_demand * 14)
    forecast_30 = round(weighted_daily_demand * 30)
    safety_stock = max(product.reorder_level, round(weighted_daily_demand * 7))
    recommendation = max(0, forecast_30 + safety_stock - product.quantity)

    return {
        'product_id': product.id,
        'product_name': product.name,
        'sku': product.sku,
        'current_quantity': product.quantity,
        'forecast_7_days': forecast_7,
        'forecast_14_days': forecast_14,
        'forecast_30_days': forecast_30,
        'reorder_recommendation': recommendation,
        'confidence': round(confidence, 2),
    }


def stockout_prediction_for_product(product, today=None):
    today = today or timezone.localdate()
    start = today - timedelta(days=90)
    rows = (
        StockLog.objects
        .filter(product=product, action__in=[StockLog.ACTION_OUT, StockLog.ACTION_SCAN_PICK], timestamp__date__gte=start)
        .values('timestamp__date')
        .annotate(total=Sum('quantity_change'))
        .order_by('timestamp__date')
    )

    daily_sales = defaultdict(int)
    for row in rows:
        daily_sales[row['timestamp__date']] = abs(row['total'] or 0)

    dates = [start + timedelta(days=offset) for offset in range(91)]
    y = np.array([daily_sales[date] for date in dates], dtype=float)
    x = np.array([[date.weekday(), offset] for offset, date in enumerate(dates)], dtype=float)

    active_days = int(np.count_nonzero(y))
    if active_days < 2:
        predicted_daily_sales = float(sum(y[-14:]) / 14)
        confidence = 0.35 if active_days else 0.2
    else:
        model = LinearRegression()
        model.fit(x, y)
        future_x = np.array([[date.weekday(), 91 + offset] for offset, date in enumerate(today + timedelta(days=day) for day in range(1, 31))], dtype=float)
        predictions = np.maximum(model.predict(future_x), 0)
        predicted_daily_sales = float(np.mean(predictions))
        confidence = min(0.95, 0.45 + (active_days / 90))

    if predicted_daily_sales <= 0:
        stockout_date = None
        days_until_stockout = None
    else:
        days_until_stockout = max(1, int(product.quantity / predicted_daily_sales))
        stockout_date = today + timedelta(days=days_until_stockout)

    return {
        'product_id': product.id,
        'sku': product.sku,
        'product_name': product.name,
        'current_quantity': product.quantity,
        'predicted_daily_sales': round(predicted_daily_sales, 2),
        'predicted_stockout_date': stockout_date,
        'days_until_stockout': days_until_stockout,
        'confidence': round(confidence, 2),
    }


def generate_reorder_purchase_orders():
    created = []
    for product in Product.objects.select_related('supplier').filter(quantity__lte=F('reorder_level')):
        existing = PurchaseOrder.objects.filter(
            product=product,
            status__in=[PurchaseOrder.STATUS_DRAFT, PurchaseOrder.STATUS_APPROVED, PurchaseOrder.STATUS_SENT],
        ).first()
        if existing:
            continue

        forecast = forecast_for_product(product)
        quantity = max(product.reorder_level * 2, forecast['reorder_recommendation'])
        if quantity <= 0:
            continue

        created.append(PurchaseOrder.objects.create(
            product=product,
            supplier=product.supplier,
            quantity=quantity,
            expected_delivery_date=timezone.localdate() + timedelta(days=product.supplier.average_lead_time_days if product.supplier else 7),
        ))
    return created


def apply_stock_change(product, quantity_change, action, staff=None, note=''):
    product.quantity += quantity_change
    if product.quantity < 0:
        raise ValueError('Insufficient stock for this movement.')
    product.save(update_fields=['quantity', 'updated_at'])
    return StockLog.objects.create(
        product=product,
        action=action,
        quantity_change=quantity_change,
        staff=staff,
        note=note,
    )


def generate_order_documents(order, dispatch_record, invoice):
    output_dir = Path(settings.BASE_DIR) / 'generated_documents'
    output_dir.mkdir(exist_ok=True)

    import time

    invoice_path = output_dir / f'invoice_{invoice.invoice_number}.pdf'
    if invoice_path.exists():
        try:
            invoice_path.unlink()
        except OSError:
            invoice_path = output_dir / f'invoice_{invoice.invoice_number}_{int(time.time())}.pdf'

    dispatch_path = output_dir / f'dispatch_{dispatch_record.id}.pdf'
    if dispatch_path.exists():
        try:
            dispatch_path.unlink()
        except OSError:
            dispatch_path = output_dir / f'dispatch_{dispatch_record.id}_{int(time.time())}.pdf'

    _write_invoice_pdf(invoice_path, order, invoice)
    _write_dispatch_pdf(dispatch_path, order, dispatch_record)

    invoice.pdf_path = str(invoice_path)
    invoice.save(update_fields=['pdf_path'])
    dispatch_record.dispatch_slip_path = str(dispatch_path)
    dispatch_record.save(update_fields=['dispatch_slip_path'])
    return str(invoice_path), str(dispatch_path)


def _write_invoice_pdf(path, order, invoice):
    pdf = canvas.Canvas(str(path), pagesize=A4)
    pdf.setFont('Helvetica-Bold', 16)
    pdf.drawString(50, 800, 'WareIQ Invoice')
    pdf.setFont('Helvetica', 10)
    pdf.drawString(50, 775, f'Invoice: {invoice.invoice_number}')
    pdf.drawString(50, 760, f'Order: {order.order_number or order.id}')
    pdf.drawString(50, 745, f'Customer: {order.customer_name}')
    pdf.drawString(50, 730, f'Issued: {invoice.issued_at or timezone.now()}')
    pdf.drawString(50, 700, f'Subtotal: {invoice.subtotal}')
    pdf.drawString(50, 685, f'Tax: {invoice.tax_amount}')
    pdf.drawString(50, 670, f'Total: {invoice.total_amount}')
    pdf.save()


def _write_dispatch_pdf(path, order, dispatch_record):
    pdf = canvas.Canvas(str(path), pagesize=A4)
    pdf.setFont('Helvetica-Bold', 16)
    pdf.drawString(50, 800, 'WareIQ Dispatch Slip')
    pdf.setFont('Helvetica', 10)
    pdf.drawString(50, 775, f'Order: {order.order_number or order.id}')
    pdf.drawString(50, 760, f'Carrier: {dispatch_record.carrier}')
    pdf.drawString(50, 745, f'Tracking: {dispatch_record.tracking_number}')
    pdf.drawString(50, 730, f'Destination: {dispatch_record.destination}')
    pdf.drawString(50, 715, f'Dispatched: {dispatch_record.dispatched_at or timezone.now()}')
    y = 685
    pdf.drawString(50, y, 'Pick List:')
    for item in order.pick_list:
        y -= 15
        pdf.drawString(65, y, f"Product {item.get('product_id')} - Qty {item.get('quantity', 1)}")
    pdf.save()


def calculate_supplier_performance():
    results = []
    for supplier in Supplier.objects.annotate(purchase_order_count=Count('purchaseorder')):
        orders = list(PurchaseOrder.objects.filter(supplier=supplier))
        received = [po for po in orders if po.received_at]
        on_time = [po for po in received if po.expected_delivery_date and po.received_at.date() <= po.expected_delivery_date]
        fill_rates = [
            (po.actual_quantity_received or 0) / po.quantity
            for po in received
            if po.quantity
        ]
        lead_times = [
            (po.received_at.date() - po.created_at.date()).days
            for po in received
        ]
        avg_lead = sum(lead_times) / len(lead_times) if lead_times else supplier.average_lead_time_days
        fill_rate = (sum(fill_rates) / len(fill_rates) * 100) if fill_rates else float(supplier.fill_rate)
        on_time_rate = (len(on_time) / len(received) * 100) if received else float(supplier.on_time_delivery_rate)
        lead_consistency = max(0, 100 - _stddev(lead_times) * 10) if len(lead_times) > 1 else 80
        score = round((on_time_rate * 0.4) + (fill_rate * 0.4) + (lead_consistency * 0.2), 2)
        results.append({
            'supplier_id': supplier.id,
            'supplier_name': supplier.name,
            'on_time_delivery_rate': round(on_time_rate, 2),
            'fill_rate': round(fill_rate, 2),
            'average_lead_time_days': round(avg_lead, 2),
            'lead_time_consistency': round(lead_consistency, 2),
            'performance_score': score,
            'purchase_order_count': supplier.purchase_order_count,
        })
    return sorted(results, key=lambda item: (item['purchase_order_count'] > 0, item['performance_score']), reverse=True)


def _stddev(values):
    if not values:
        return 0
    mean = sum(values) / len(values)
    variance = sum((value - mean) ** 2 for value in values) / len(values)
    return sqrt(variance)


def _distance(start, end):
    return sqrt((start[0] - end[0]) ** 2 + (start[1] - end[1]) ** 2)


# ---------------------------------------------------------------------------
# Dead stock identification
# ---------------------------------------------------------------------------

DEAD_STOCK_THRESHOLDS = [30, 60, 90]


def dead_stock_report(today=None):
    """Return products that have had zero OUT/SCAN_PICK movements for 30, 60,
    and 90 day windows.  A product is included in a window if it has stock
    (quantity > 0) but NO outbound movement since the window start date."""
    today = today or timezone.localdate()
    results = []

    # Pre-fetch the last outbound movement date for each product in one query.
    last_movement_qs = (
        StockLog.objects
        .filter(action__in=[StockLog.ACTION_OUT, StockLog.ACTION_SCAN_PICK])
        .values('product_id')
        .annotate(last_movement=Max('timestamp'))
    )
    last_movement_by_product = {
        row['product_id']: row['last_movement'].date()
        for row in last_movement_qs
    }

    for product in Product.objects.select_related('supplier').filter(quantity__gt=0).order_by('sku'):
        last_moved = last_movement_by_product.get(product.id)

        if last_moved is None:
            # Never had any outbound movement — dead since creation
            days_since_movement = (today - product.created_at.date()).days
        else:
            days_since_movement = (today - last_moved).days

        # Determine which thresholds this product breaches
        flags = {f'dead_{t}d': days_since_movement >= t for t in DEAD_STOCK_THRESHOLDS}
        if not any(flags.values()):
            continue

        results.append({
            'product_id': product.id,
            'sku': product.sku,
            'product_name': product.name,
            'zone': product.zone,
            'bin_location': product.bin_location,
            'current_quantity': product.quantity,
            'unit_price': float(product.unit_price),
            'stock_value': float(product.quantity * product.unit_price),
            'last_movement_date': last_moved,
            'days_since_movement': days_since_movement,
            **flags,
        })

    results.sort(key=lambda r: r['days_since_movement'], reverse=True)
    return results


# ---------------------------------------------------------------------------
# Order batching — group pending orders into combined pick runs
# ---------------------------------------------------------------------------

BATCH_ZONE_RADIUS = 2  # aisle distance within which bins are considered "nearby"


def batch_orders_by_proximity(max_orders_per_batch: int = 5):
    """Group PENDING orders whose pick lists share nearby bin locations into
    combined pick-run batches.  Returns a list of batches, each containing:
      - batch_id  (integer index, 1-based)
      - order_ids (list of Order PKs in this batch)
      - zones     (distinct zones touched)
      - total_items (sum of all items)
      - optimized_route  (greedy-nearest-neighbour across ALL items)
      - optimized_distance (float)
    """
    pending_orders = list(
        Order.objects
        .filter(status=Order.STATUS_PENDING)
        .exclude(pick_list=[])
        .order_by('created_at')
    )
    if not pending_orders:
        return []

    # Build a map: order -> list of (aisle, row) coordinates from its pick list
    def order_coords(order):
        product_ids = [item.get('product_id') for item in order.pick_list if item.get('product_id')]
        return list(
            Product.objects
            .filter(id__in=product_ids)
            .values_list('aisle', 'row', 'zone', 'bin_location', 'sku', 'id')
        )

    order_data = {order.id: order_coords(order) for order in pending_orders}

    # Greedy clustering: start a new batch, keep adding orders whose centroid
    # is within BATCH_ZONE_RADIUS aisle-units of the batch centroid.
    batches = []
    used = set()

    for anchor in pending_orders:
        if anchor.id in used:
            continue
        anchor_coords = order_data[anchor.id]
        if not anchor_coords:
            continue

        batch_orders = [anchor]
        used.add(anchor.id)

        anchor_centroid = _centroid([(c[0], c[1]) for c in anchor_coords])

        for candidate in pending_orders:
            if candidate.id in used:
                continue
            if len(batch_orders) >= max_orders_per_batch:
                break
            cand_coords = order_data[candidate.id]
            if not cand_coords:
                continue
            cand_centroid = _centroid([(c[0], c[1]) for c in cand_coords])
            if _distance(anchor_centroid, cand_centroid) <= BATCH_ZONE_RADIUS:
                batch_orders.append(candidate)
                used.add(candidate.id)

        # Collect all products across the batch for a unified route
        all_coords = []
        for order in batch_orders:
            for c in order_data[order.id]:
                all_coords.append({
                    'product_id': c[5],
                    'sku': c[4],
                    'bin_location': c[3],
                    'zone': c[2],
                    'aisle': c[0],
                    'row': c[1],
                    'coordinates': (c[0], c[1]),
                    'order_id': order.id,
                })

        route, distance = _greedy_route(all_coords)
        zones = sorted({item['zone'] for item in all_coords})

        batches.append({
            'batch_id': len(batches) + 1,
            'order_ids': [o.id for o in batch_orders],
            'order_count': len(batch_orders),
            'zones': zones,
            'total_items': len(all_coords),
            'optimized_route': route,
            'optimized_distance': distance,
        })

    return batches


def _centroid(coords):
    if not coords:
        return (0, 0)
    return (sum(c[0] for c in coords) / len(coords), sum(c[1] for c in coords) / len(coords))


def _greedy_route(items):
    """Nearest-neighbour greedy TSP starting and ending at dispatch point (0,0)."""
    remaining = list(items)
    route = []
    current = DISPATCH_POINT
    distance = 0.0
    while remaining:
        next_item = min(remaining, key=lambda item: _distance(current, item['coordinates']))
        distance += _distance(current, next_item['coordinates'])
        current = next_item['coordinates']
        route.append(next_item)
        remaining.remove(next_item)
    distance += _distance(current, DISPATCH_POINT)
    return route, round(distance, 2)


# ---------------------------------------------------------------------------
# Smart bin allocation — suggest optimal bin for incoming stock
# ---------------------------------------------------------------------------

_BIN_FORMAT = '{zone}-{aisle:02d}-{row:02d}'


def suggest_bin_for_product(product_id: int, incoming_quantity: int = 1):
    """Suggest the optimal bin location for placing incoming stock.

    Priority rules (highest to lowest):
    1. Keep the product in its CURRENT bin if it has remaining capacity.
    2. Place near the product's existing zone to minimise walking distance.
    3. Prefer an aisle/row that is already used but has space (consolidation).
    4. Use the emptiest available bin slot if no nearby slot found.

    Returns a dict with recommendation details and reasoning.
    """
    try:
        product = Product.objects.select_related('supplier').get(id=product_id)
    except Product.DoesNotExist:
        return {'error': f'Product {product_id} not found.'}

    # --------------- gather current warehouse layout ---------------
    all_products = list(Product.objects.values('id', 'sku', 'zone', 'aisle', 'row', 'bin_location', 'quantity'))

    # Build occupation map:  (zone, aisle, row) -> list of skus + quantities
    bin_map = defaultdict(list)
    for p in all_products:
        bin_map[(p['zone'], p['aisle'], p['row'])].append(p)

    # Current product location
    current_bin_key = (product.zone, product.aisle, product.row)
    current_bin_products = bin_map.get(current_bin_key, [])
    current_bin_qty = sum(p['quantity'] for p in current_bin_products)

    # Simple capacity model: max 500 units per bin slot.
    BIN_CAPACITY = 500

    reasons = []

    # Rule 1 — keep in current bin if there's room
    if current_bin_qty + incoming_quantity <= BIN_CAPACITY:
        reasons.append('Current bin has sufficient capacity — consolidation preferred.')
        return _bin_suggestion(
            product.bin_location, product.zone, product.aisle, product.row,
            score=100, reasons=reasons, product=product,
            current_bin_qty=current_bin_qty, incoming_quantity=incoming_quantity,
        )

    # Rule 2 — look for another bin in the same zone with space
    same_zone_bins = [
        key for key in bin_map
        if key[0] == product.zone and key != current_bin_key
    ]
    best_zone_bin = None
    best_zone_score = -1
    for key in same_zone_bins:
        qty = sum(p['quantity'] for p in bin_map[key])
        if qty + incoming_quantity <= BIN_CAPACITY:
            # Prefer closer aisles (minimise walk)
            walk = abs(key[1] - product.aisle) + abs(key[2] - product.row)
            zone_score = 80 - walk
            if zone_score > best_zone_score:
                best_zone_score = zone_score
                best_zone_bin = key

    if best_zone_bin:
        zone, aisle, row = best_zone_bin
        bin_loc = _BIN_FORMAT.format(zone=zone, aisle=aisle, row=row)
        reasons.append('Current bin is full. Nearest bin in same zone selected.')
        return _bin_suggestion(
            bin_loc, zone, aisle, row,
            score=best_zone_score, reasons=reasons, product=product,
            current_bin_qty=sum(p['quantity'] for p in bin_map[best_zone_bin]),
            incoming_quantity=incoming_quantity,
        )

    # Rule 3 — any bin in warehouse with space (consolidation-first)
    all_occupied_bins = [
        (key, sum(p['quantity'] for p in prods))
        for key, prods in bin_map.items()
        if sum(p['quantity'] for p in prods) + incoming_quantity <= BIN_CAPACITY
    ]
    all_occupied_bins.sort(key=lambda item: item[1], reverse=True)  # most-full first (consolidate)
    if all_occupied_bins:
        key, qty = all_occupied_bins[0]
        zone, aisle, row = key
        bin_loc = _BIN_FORMAT.format(zone=zone, aisle=aisle, row=row)
        reasons.append('No space in current zone. Redirecting to most-consolidated available bin.')
        return _bin_suggestion(
            bin_loc, zone, aisle, row,
            score=50, reasons=reasons, product=product,
            current_bin_qty=qty, incoming_quantity=incoming_quantity,
        )

    # Rule 4 — suggest a brand-new bin slot (overflow)
    existing_aisles = sorted({key[1] for key in bin_map})
    new_aisle = (max(existing_aisles) + 1) if existing_aisles else 1
    new_zone = product.zone
    new_row = 1
    bin_loc = _BIN_FORMAT.format(zone=new_zone, aisle=new_aisle, row=new_row)
    reasons.append('Warehouse bins are at capacity. A new bin slot is recommended.')
    return _bin_suggestion(
        bin_loc, new_zone, new_aisle, new_row,
        score=20, reasons=reasons, product=product,
        current_bin_qty=0, incoming_quantity=incoming_quantity,
    )


def _bin_suggestion(bin_location, zone, aisle, row, score, reasons, product,
                    current_bin_qty, incoming_quantity):
    return {
        'product_id': product.id,
        'sku': product.sku,
        'product_name': product.name,
        'suggested_bin': bin_location,
        'suggested_zone': zone,
        'suggested_aisle': aisle,
        'suggested_row': row,
        'current_bin': product.bin_location,
        'current_zone': product.zone,
        'incoming_quantity': incoming_quantity,
        'bin_current_occupancy': current_bin_qty,
        'confidence_score': score,
        'reasons': reasons,
        'same_bin_as_current': bin_location == product.bin_location,
    }
