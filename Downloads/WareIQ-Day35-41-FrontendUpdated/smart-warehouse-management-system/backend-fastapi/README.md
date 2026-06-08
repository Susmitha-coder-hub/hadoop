# WareIQ FastAPI IoT Backend

Durga Prasad's IoT integration service receives ESP32-style sensor readings and stores them in MongoDB.

## Run

```bash
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

## Sensor Ingestion

```http
POST /iot/sensor/
x-device-token: wareiq-esp32-demo-token
```

Payload:

```json
{
  "sensor_id": "ESP32-TEMP-A",
  "zone": "A",
  "type": "temp",
  "value": 24.5,
  "unit": "C",
  "timestamp": "2026-05-11T10:00:00Z"
}
```

## Simulation

```bash
python simulate_esp32.py
```
