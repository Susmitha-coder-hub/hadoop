# WareIQ ML Service — Demand Forecasting

Standalone FastAPI service for regression-based stock demand prediction.
Runs on **port 8002**.

## Setup

```bash
cd ml-service
pip install -r requirements.txt
```

## Run

```bash
uvicorn main:app --reload --port 8002
```

## Usage

### 1. Train all products
```
POST http://localhost:8002/train
```

### 2. Train single product
```
POST http://localhost:8002/train/{product_id}
```

### 3. Predict demand (7 days default)
```
GET http://localhost:8002/predict/demand/{product_id}
GET http://localhost:8002/predict/demand/{product_id}?window=14
GET http://localhost:8002/predict/demand/{product_id}?window=30
```

### 4. Predict all products
```
GET http://localhost:8002/predict/demand?window=7
```

## Sample Response

```json
{
  "product_id": 1,
  "window_days": 7,
  "total_predicted_units": 28.5,
  "daily_breakdown": [
    { "date": "2026-05-17", "predicted_units": 4.2 },
    { "date": "2026-05-18", "predicted_units": 3.8 },
    ...
  ]
}
```

## Swagger Docs
```
http://localhost:8002/docs
```
