import os
from datetime import datetime, timezone

from pymongo import MongoClient


MONGO_URI = os.getenv('WAREIQ_MONGO_URI', 'mongodb://localhost:27017/')
MONGO_DB_NAME = os.getenv('WAREIQ_MONGO_DB', 'wareiq')


def get_mongo_db():
    client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=800)
    return client[MONGO_DB_NAME]


def log_audit_event(event_type, item_id=None, staff_id=None, bin_location='', order_id=None, details=None):
    try:
        db = get_mongo_db()
        db.audit_trail.insert_one({
            'item_id': item_id,
            'event_type': event_type,
            'staff_id': staff_id,
            'bin_location': bin_location,
            'timestamp': datetime.now(timezone.utc),
            'order_id': order_id,
            'details': details or {},
        })
    except Exception:
        return False
    return True


def log_activity(user_id, action, module, details=None):
    try:
        db = get_mongo_db()
        db.activity_history.insert_one({
            'user_id': user_id,
            'action': action,
            'module': module,
            'timestamp': datetime.now(timezone.utc),
            'details': details or {},
        })
    except Exception:
        return False
    return True
