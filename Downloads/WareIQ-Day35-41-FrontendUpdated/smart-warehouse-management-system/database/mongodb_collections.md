# WareIQ MongoDB Collections

Durga Prasad owns the integration MongoDB collections used by IoT, audit, and realtime alerts.

## `sensor_logs`

Stores ESP32/FastAPI sensor readings.

Fields:

- `sensor_id`
- `zone`
- `type` - `temp`, `humidity`, `weight`, or `motion`
- `value`
- `unit`
- `timestamp`
- `created_at`
- `breach`

Indexes:

- `sensor_id + timestamp`
- `zone + type + timestamp`

## `audit_trail`

Stores item-level operational events.

Fields:

- `item_id`
- `event_type`
- `staff_id`
- `bin_location`
- `timestamp`
- `order_id`
- `details`

Indexes:

- `item_id + timestamp`

## `activity_history`

Stores user, IoT, alert, and module-level activity.

Fields:

- `user_id`
- `action`
- `module`
- `timestamp`
- `details`

Indexes:

- `module + timestamp`
