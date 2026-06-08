import pandas as pd
import numpy as np
from datetime import datetime, timedelta
from db import fetch_sales_history
from train import build_features, load_model

def predict_demand(product_id, window=7):
    """
    Predict total demand for next `window` days for a product.
    Returns day-by-day predictions and total.
    """
    model = load_model(product_id)
    if model is None:
        return None, "Model not trained for this product. Call /train first."

    # Build feature base from historical data
    rows = fetch_sales_history(product_id)
    if not rows:
        return None, "No sales history found."

    df = pd.DataFrame(rows)
    df = build_features(df)

    # Use last row as base state
    last_row = df.iloc[-1]
    last_date = pd.to_datetime(last_row["sold_on"])
    last_qty = float(last_row["sold_quantity"])
    rolling_avg = float(last_row["rolling_avg_7"])

    lag_1 = float(df["sold_quantity"].iloc[-1])
    lag_3 = float(df["sold_quantity"].iloc[-3]) if len(df) >= 3 else lag_1
    lag_7 = float(df["sold_quantity"].iloc[-7]) if len(df) >= 7 else lag_1

    predictions = []
    total = 0

    for i in range(1, window + 1):
        future_date = last_date + timedelta(days=i)
        features = np.array([[
            future_date.dayofweek,
            future_date.day,
            rolling_avg,
            lag_1,
            lag_3,
            lag_7
        ]])
        pred = max(0, round(float(model.predict(features)[0]), 2))
        predictions.append({
            "date": future_date.strftime("%Y-%m-%d"),
            "predicted_units": pred
        })
        total += pred

        # Slide lags forward
        lag_7 = lag_3
        lag_3 = lag_1
        lag_1 = pred
        rolling_avg = (rolling_avg * 6 + pred) / 7  # update rolling avg

    return {
        "product_id": product_id,
        "window_days": window,
        "total_predicted_units": round(total, 2),
        "daily_breakdown": predictions
    }, None
