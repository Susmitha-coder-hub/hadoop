import os
from datetime import datetime, timezone
from typing import Literal, Optional

from fastapi import Depends, FastAPI, Header, HTTPException, status
from pydantic import BaseModel, Field, field_validator
from pymongo import ASCENDING, MongoClient


MONGO_URI = os.getenv('WAREIQ_MONGO_URI', 'mongodb://localhost:27017/')
MONGO_DB = os.getenv('WAREIQ_MONGO_DB', 'wareiq')
IOT_DEVICE_TOKEN = os.getenv('WAREIQ_IOT_DEVICE_TOKEN', 'wareiq-esp32-demo-token')

app = FastAPI(title='WareIQ IoT Integration API', version='1.0.0')
client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=1000)
db = client[MONGO_DB]


class SensorData(BaseModel):
    sensor_id: str = Field(min_length=2, max_length=80)
    zone: str = Field(min_length=1, max_length=40)
    type: Literal['temp', 'humidity', 'weight', 'motion']
    value: float
    unit: str = Field(min_length=1, max_length=12)
    timestamp: Optional[datetime] = None

    @field_validator('value')
    @classmethod
    def validate_sensor_range(cls, value, info):
        sensor_type = info.data.get('type')
        ranges = {
            'temp': (-30, 80),
            'humidity': (0, 100),
            'weight': (0, 10000),
            'motion': (0, 1),
        }
        if sensor_type in ranges:
            low, high = ranges[sensor_type]
            if value < low or value > high:
                raise ValueError(f'{sensor_type} value must be between {low} and {high}')
        return value


class SensorAck(BaseModel):
    acknowledged: bool
    sensor_id: str
    stored_id: str
    breach: bool
    message: str


def require_device(x_device_token: str = Header(default='')):
    if x_device_token != IOT_DEVICE_TOKEN:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid IoT device token.')
    return True


def ensure_indexes():
    db.sensor_logs.create_index([('sensor_id', ASCENDING), ('timestamp', ASCENDING)])
    db.sensor_logs.create_index([('zone', ASCENDING), ('type', ASCENDING), ('timestamp', ASCENDING)])
    db.audit_trail.create_index([('item_id', ASCENDING), ('timestamp', ASCENDING)])
    db.activity_history.create_index([('module', ASCENDING), ('timestamp', ASCENDING)])


def is_breach(data: SensorData):
    thresholds = {
        'temp': float(os.getenv('WAREIQ_TEMP_THRESHOLD', 35)),
        'humidity': float(os.getenv('WAREIQ_HUMIDITY_THRESHOLD', 75)),
        'weight': float(os.getenv('WAREIQ_WEIGHT_THRESHOLD', 5000)),
        'motion': float(os.getenv('WAREIQ_MOTION_THRESHOLD', 0)),
    }
    if data.type == 'motion':
        return data.value > thresholds[data.type]
    return data.value >= thresholds[data.type]


@app.on_event('startup')
def startup():
    try:
        ensure_indexes()
    except Exception as exc:
        print(f'MongoDB index setup skipped: {exc}')


@app.get('/')
def home():
    return {'message': 'WareIQ IoT Integration API running'}


@app.get('/health')
def health():
    return {'status': 'ok', 'service': 'wareiq-fastapi-iot'}


@app.post('/iot/sensor/', response_model=SensorAck, dependencies=[Depends(require_device)])
def receive_sensor(data: SensorData):
    timestamp = data.timestamp or datetime.now(timezone.utc)
    breach = is_breach(data)
    document = data.model_dump()
    document['timestamp'] = timestamp
    document['created_at'] = datetime.now(timezone.utc)
    document['breach'] = breach

    try:
        result = db.sensor_logs.insert_one(document)
        db.activity_history.insert_one({
            'user_id': data.sensor_id,
            'action': 'sensor_reading_received',
            'module': 'iot',
            'timestamp': datetime.now(timezone.utc),
            'details': {
                'zone': data.zone,
                'type': data.type,
                'value': data.value,
                'unit': data.unit,
                'breach': breach,
            },
        })
    except Exception as exc:
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=f'MongoDB unavailable: {exc}')

    return SensorAck(
        acknowledged=True,
        sensor_id=data.sensor_id,
        stored_id=str(result.inserted_id),
        breach=breach,
        message='Sensor data stored successfully',
    )


@app.get('/iot/sensor/recent/')
def recent_sensor_logs(limit: int = 20):
    limit = max(1, min(limit, 100))
    rows = db.sensor_logs.find().sort('timestamp', -1).limit(limit)
    logs = []
    for row in rows:
        row['_id'] = str(row['_id'])
        logs.append(row)
    return {'count': len(logs), 'results': logs}
