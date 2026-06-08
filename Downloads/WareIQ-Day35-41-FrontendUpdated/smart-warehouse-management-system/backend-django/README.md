# WareIQ Django Backend

Core backend APIs for Surya Kiran's WareIQ responsibilities: authentication, inventory, stock movements, barcode lookup, AI pick routing, purchase orders, and demand forecasting.

## Setup

```bash
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_wareiq
python manage.py runserver
```

The default database is MySQL using database `svm`, user `root`, and password from `WAREIQ_DB_PASSWORD` or `kiran@123`.

For local SQLite testing:

```bash
set WAREIQ_USE_SQLITE=1
python manage.py migrate
```

## Main APIs

- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/refresh/`
- `GET|POST /api/products/barcode/<barcode>/`
- `GET|POST /api/products/`
- `PATCH /api/products/<id>/move-bin/`
- `POST /api/stock/in/`
- `POST /api/stock/out/`
- `GET /api/orders/<id>/picklist/`
- `GET /api/forecast/demand/`
- `GET /api/forecast/stockout-calendar/`
- `PATCH /api/purchase-orders/<id>/approve/`
- `POST /api/purchase-orders/generate-reorders/`
- `GET|POST /api/invoices/`
- `GET|POST /api/dispatch-records/`
- `POST /api/dispatch/`
- `GET|POST /api/returns/`
- `PATCH /api/returns/<id>/clearance/`
- `GET|POST /api/cycle-counts/`
- `POST /api/cycle-counts/<id>/scan/`
- `PATCH /api/cycle-counts/<id>/complete/`
- `GET /api/suppliers/performance/`
- `GET /api/export/invoices/`
- `GET /api/export/purchase-orders/`
- `GET /api/export/stock-valuation/`

Use `Authorization: Bearer <access-token>` for protected endpoints.

## User Roles

WareIQ now uses only two backend roles:

- `Admin/Manager` - full management access, including product deletion, purchase order approval, invoices, dispatch records, and forecasting.
- `Staff` - warehouse operation access, including inventory viewing, stock movement, barcode scanning, and picklist access.

## Background Jobs

Celery is configured with Redis and runs `orders.tasks.check_reorder_levels` hourly through Celery Beat.
It also schedules `orders.tasks.schedule_daily_cycle_count` daily for rotating zone counts.

```bash
celery -A config worker -l info
celery -A config beat -l info
```
