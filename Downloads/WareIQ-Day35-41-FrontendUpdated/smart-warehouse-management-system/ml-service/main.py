from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from train import train_all, train_product_model
from predict import predict_demand

app = FastAPI(
    title="WareIQ ML Service",
    description="Demand Forecasting using Linear Regression",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {"service": "WareIQ ML Service", "status": "running", "port": 8002}


# ── TRAIN ──

@app.post("/train")
def train_all_models():
    """Train regression models for all products in DB."""
    results = train_all()
    return {
        "message": "Training complete",
        "products_trained": len(results),
        "metrics": results
    }

@app.post("/train/{product_id}")
def train_single_product(product_id: int):
    """Train model for a specific product."""
    _, metrics = train_product_model(product_id)
    if metrics == "Not enough data":
        raise HTTPException(status_code=400, detail="Not enough sales history to train.")
    return {
        "message": f"Model trained for product {product_id}",
        "metrics": metrics
    }


# ── PREDICT ──

@app.get("/predict/demand/{product_id}")
def get_demand_forecast(
    product_id: int,
    window: int = Query(default=7, ge=1, le=30, description="Forecast window in days (1-30)")
):
    """
    Predict demand for a product over the next N days.
    Query param: window (default 7, max 30)
    """
    result, error = predict_demand(product_id, window)
    if error:
        raise HTTPException(status_code=404, detail=error)
    return result


@app.get("/predict/demand")
def get_all_demand_forecast(window: int = Query(default=7, ge=1, le=30)):
    """Predict demand for all products."""
    from db import fetch_all_product_ids
    product_ids = fetch_all_product_ids()
    output = []
    for pid in product_ids:
        result, error = predict_demand(pid, window)
        if result:
            output.append(result)
    return {
        "window_days": window,
        "total_products": len(output),
        "forecasts": output
    }
