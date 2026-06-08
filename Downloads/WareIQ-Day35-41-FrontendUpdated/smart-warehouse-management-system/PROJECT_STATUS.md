# Smart Warehouse Management System - Project Status

Last updated: 2026-05-16

## End-to-End Implementation Status

### Overall Flow

The project is implemented as a multi-service smart warehouse system:

```text
React Frontend -> Django REST Backend -> MySQL / MongoDB-backed warehouse data
React Frontend -> ML Service -> Demand forecast predictions
React Frontend -> Realtime Server -> Live scan/update events
FastAPI Service -> IoT / ESP32 simulation support
```

The main end-to-end application flow is partially complete and usable for core warehouse operations. Authentication, dashboard, inventory, orders, reports, scanner workflows, CSV exports, and ML demand forecasting have implementation in place. Several advanced backend capabilities exist but still need full frontend screens or complete UI wiring.

## Implemented End-to-End

### Authentication

Status: Implemented

- Login and registration are wired from the React frontend to Django auth endpoints.
- Token refresh is handled through the frontend Axios interceptor.
- Protected and role-based routes are configured.

### Dashboard

Status: Implemented with backend data

- Dashboard loads products and orders from the Django backend.
- Main KPIs are calculated on the frontend from backend data.
- Dashboard refreshes after scanner inventory events.

### Inventory

Status: Mostly implemented

- Product list loads from the backend.
- Product create, update, and delete actions are wired.
- Barcode lookup is connected.
- Inventory scanner modal is connected.
- Product details include barcode information.

Remaining gap:

- Product form does not yet expose all backend fields such as barcode, bin location, zone, aisle, row, reorder level, unit price, and supplier.

### Scanner

Status: Implemented for live receive and dispatch flows

- `/scanner` route is available.
- `/m/:sessionKey` mobile scanner route is available.
- Receive Stock scan flow calls backend barcode lookup and stock-in APIs.
- Pick / Dispatch scan flow calls backend barcode confirmation and reduces stock.
- Successful scan operations publish realtime update events.
- Dashboard and Inventory refresh after scan events.

Remaining gap:

- Older scanner components under `frontend/features/scanner/` still exist and are not part of the live routed flow.

### Orders

Status: Partially implemented end-to-end

- Orders load from the backend.
- Basic order creation is wired.
- Order status updates are wired.
- Order details and timeline UI exist.

Remaining gaps:

- Create Order still sends an empty `pick_list`.
- Product selection and item quantity selection are not fully implemented.
- Dispatch dock and tracking code are only handled locally in the frontend and are not fully persisted through backend dispatch records.
- Packed quantities are derived from order status instead of backend scan/dispatch records.

### Reports

Status: Implemented with active enhancements

- Reports page loads product and order data for summary KPIs.
- CSV exports are wired for stock valuation, purchase orders, and invoices.
- AI Demand Forecast panel is wired to the ML service.
- Product selector and 7/14/30 day forecast window are connected.
- Forecast chart renders predicted demand.
- Current uncommitted frontend change adds AI Suggestions below the forecast chart.

### ML Demand Forecasting

Status: Implemented

- `ml-service` exists as a standalone FastAPI service on port 8002.
- Demand prediction endpoints are implemented.
- Training endpoints are implemented.
- Serialized product models exist under `ml-service/model/`.
- Reports page consumes `/predict/demand/{product_id}`.

### Realtime Server

Status: Implemented as supporting service

- Node realtime server exists under `realtime-server/`.
- Frontend scanner flows publish realtime scan/update events.

### FastAPI IoT Service

Status: Present / supporting service

- `backend-fastapi` exists with FastAPI entrypoint and ESP32 simulation helper.
- It is separate from the main Django-backed warehouse workflow.

### Service Startup

Status: Script added, not committed

- `start_servers.bat` exists and starts:
  - Django backend on port 8000
  - FastAPI IoT service on port 8001
  - ML service on port 8002
  - Realtime server on port 5000

## Backend Features Implemented But Not Fully Exposed In Frontend

The Django backend has APIs/models for these areas, but full frontend modules are still pending or incomplete:

- purchase order management and approval
- invoice list/detail workflows
- dispatch records
- return processing
- cycle counts
- stock movement forms
- stockout calendar
- dead stock report
- order batching / pick routing
- supplier performance dashboard
- bin suggestion / move-bin workflow

## Current Repository State

Git status on 2026-05-16:

```text
Branch: main
Tracking: origin/main
State: ahead by 1 commit
Modified: frontend/pages/Reports/ReportsPage.jsx
Untracked: start_servers.bat
Latest commit: 6adc3f2 feat: add ML demand forecasting service and wire Reports forecast panel
```

Verification note:

- `npm run build` could not run through PowerShell because `npm.ps1` is blocked by the system execution policy.
- A retry with `npm.cmd run build` was started but interrupted by the user, so no fresh build result is recorded in this update.

## Practical Next Steps

1. Commit or review the current Reports AI Suggestions change.
2. Decide whether to commit `start_servers.bat`.
3. Complete order item selection and real `pick_list` creation.
4. Persist dispatch dock/tracking through backend dispatch records.
5. Add missing inventory fields to the product form.
6. Build frontend screens for the backend-only modules listed above.
