import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score
import joblib
import os
from db import fetch_sales_history, fetch_all_product_ids

MODEL_DIR = "model"

def build_features(df):
    """
    Build features from raw sales history DataFrame.
    Columns expected: sold_on (date), sold_quantity (int)
    """
    df = df.sort_values("sold_on").reset_index(drop=True)
    df["sold_on"] = pd.to_datetime(df["sold_on"])
    df["day_of_week"] = df["sold_on"].dt.dayofweek      # 0=Mon, 6=Sun
    df["day_of_month"] = df["sold_on"].dt.day
    df["rolling_avg_7"] = df["sold_quantity"].rolling(window=7, min_periods=1).mean()
    df["lag_1"] = df["sold_quantity"].shift(1).fillna(0)
    df["lag_3"] = df["sold_quantity"].shift(3).fillna(0)
    df["lag_7"] = df["sold_quantity"].shift(7).fillna(0)
    return df

def train_product_model(product_id):
    rows = fetch_sales_history(product_id)
    if len(rows) < 10:
        return None, "Not enough data"

    df = pd.DataFrame(rows)
    df = build_features(df)

    features = ["day_of_week", "day_of_month", "rolling_avg_7", "lag_1", "lag_3", "lag_7"]
    X = df[features].values
    y = df["sold_quantity"].values

    model = LinearRegression()
    model.fit(X, y)

    y_pred = model.predict(X)
    mae = mean_absolute_error(y, y_pred)
    r2 = r2_score(y, y_pred)

    # Save model
    os.makedirs(MODEL_DIR, exist_ok=True)
    model_path = os.path.join(MODEL_DIR, f"product_{product_id}.joblib")
    joblib.dump(model, model_path)

    return model, {"mae": round(mae, 2), "r2": round(r2, 4)}

def train_all():
    product_ids = fetch_all_product_ids()
    results = {}
    for pid in product_ids:
        _, metrics = train_product_model(pid)
        results[pid] = metrics
    return results

def load_model(product_id):
    model_path = os.path.join(MODEL_DIR, f"product_{product_id}.joblib")
    if not os.path.exists(model_path):
        return None
    return joblib.load(model_path)
