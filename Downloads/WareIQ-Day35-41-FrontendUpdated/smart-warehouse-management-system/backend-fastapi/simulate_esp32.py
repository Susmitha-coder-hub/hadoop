import os
import random
import time
from datetime import datetime, timezone

import requests


API_URL = os.getenv('WAREIQ_IOT_URL', 'http://127.0.0.1:8001/iot/sensor/')
DEVICE_TOKEN = os.getenv('WAREIQ_IOT_DEVICE_TOKEN', 'wareiq-esp32-demo-token')
INTERVAL_SECONDS = int(os.getenv('WAREIQ_SIM_INTERVAL_SECONDS', '60'))


SENSORS = [
    ('ESP32-TEMP-A', 'A', 'temp', 'C', 18, 30, 40),
    ('ESP32-HUM-B', 'B', 'humidity', '%', 40, 65, 85),
    ('ESP32-WGT-C', 'C', 'weight', 'kg', 100, 600, 5500),
    ('ESP32-MOT-D', 'D', 'motion', 'state', 0, 0, 1),
]


def build_payload():
    sensor_id, zone, sensor_type, unit, low, high, breach = random.choice(SENSORS)
    value = breach if random.random() < 0.15 else random.uniform(low, high)
    if sensor_type == 'motion':
        value = int(value)
    return {
        'sensor_id': sensor_id,
        'zone': zone,
        'type': sensor_type,
        'value': round(value, 2) if isinstance(value, float) else value,
        'unit': unit,
        'timestamp': datetime.now(timezone.utc).isoformat(),
    }


def main():
    while True:
        payload = build_payload()
        response = requests.post(
            API_URL,
            json=payload,
            headers={'x-device-token': DEVICE_TOKEN},
            timeout=10,
        )
        print(response.status_code, response.text)
        time.sleep(INTERVAL_SECONDS)


if __name__ == '__main__':
    main()
