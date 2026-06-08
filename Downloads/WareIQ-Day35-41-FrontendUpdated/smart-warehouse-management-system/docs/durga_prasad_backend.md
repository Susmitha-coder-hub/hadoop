# Durga Prasad Backend Implementation

## Implemented Areas

- FastAPI IoT ingestion service with device token authentication.
- MongoDB collection/index setup for `sensor_logs`, `audit_trail`, and `activity_history`.
- ESP32 simulation script for temperature, humidity, weight, and motion readings.
- Order status API: `PATCH /api/orders/{id}/status/`.
- Barcode pick audit logging to MongoDB audit trail.
- Dispatch confirmation API with stock deduction, invoice creation, dispatch record creation, and PDF generation.
- Return workflow API with inspection/restock clearance.
- Cycle counting API with scan/discrepancy tracking and Celery Beat scheduling.
- Supplier performance API with supplier ranking score.
- Accounting CSV exports for invoices, purchase orders, and stock valuation.

## FastAPI

Path:

```text
backend-fastapi/
```

Run:

```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

Sensor endpoint:

```http
POST /iot/sensor/
x-device-token: wareiq-esp32-demo-token
```

## Django APIs

- `PATCH /api/orders/{id}/status/`
- `POST /api/dispatch/`
- `GET|POST /api/returns/`
- `PATCH /api/returns/{id}/clearance/`
- `GET|POST /api/cycle-counts/`
- `POST /api/cycle-counts/{id}/scan/`
- `PATCH /api/cycle-counts/{id}/complete/`
- `GET /api/suppliers/performance/`
- `GET /api/export/invoices/`
- `GET /api/export/purchase-orders/`
- `GET /api/export/stock-valuation/`

## Notes

Full live integration needs MySQL, MongoDB, Redis, Django, FastAPI, and the Node realtime server running together.
