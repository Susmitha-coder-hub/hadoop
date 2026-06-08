# WareIQ Realtime Alert Server

Socket.IO service used by WareIQ dashboards and handheld screens for live warehouse alerts.

## Run

```bash
npm install
npm run dev
```

Default URL: `http://localhost:3000`

Environment variables:

- `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`
- `MONGO_URI`
- `CLIENT_ORIGIN`
- `ALERT_SECRET`
- `STOCK_POLL_MS`
- `SENSOR_POLL_MS`
- `ESCALATION_MS`

## Events

- `warehouse:alert` - emitted when an alert is posted.
- `warehouse:alerts:recent` - sent to each new client with the latest 50 alerts.
- `alert:low_stock` - emitted when MySQL product stock is below reorder level.
- `alert:sensor_breach` - emitted when MongoDB sensor logs cross thresholds.
- `alert:expiry_warning` - emitted when a product expires within 7 days.
- `alert:escalation` - emitted to the `admin` room when an alert is not acknowledged in 15 minutes.
- `alert:acknowledged` - emitted after dashboard acknowledgement.

## HTTP endpoints

- `GET /health`
- `GET /alerts/recent`
- `POST /alerts` with header `x-alert-secret`.
- `PATCH /alerts/:id/ack`
