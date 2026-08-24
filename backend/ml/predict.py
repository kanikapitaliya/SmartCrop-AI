import sys
import os
import json
import joblib
import pandas as pd
import numpy as np

PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

MODEL_PATH = os.path.join(os.path.dirname(__file__), '../../models/best_model.joblib')
METRICS_PATH = os.path.join(os.path.dirname(__file__), '../../models/model_metrics.json')

_model_cache = None
_metrics_cache = None

def load_artifacts():
    global _model_cache, _metrics_cache
    if _model_cache is None:
        if not os.path.exists(MODEL_PATH):
            try:
                from backend.ml.train import train_and_evaluate
            except ModuleNotFoundError:
                from ml.train import train_and_evaluate
            train_and_evaluate()
        _model_cache = joblib.load(MODEL_PATH)

        
    if _metrics_cache is None and os.path.exists(METRICS_PATH):
        with open(METRICS_PATH, 'r') as f:
            _metrics_cache = json.load(f)
            
    return _model_cache, _metrics_cache

def predict_yield(input_data: dict):
    """
    input_data: dict containing feature values matching training columns
    Returns: dict with predicted_yield, predicted_production, model_used
    """
    model, metrics = load_artifacts()
    
    # Required columns in exact order
    required_cols = [
        'State', 'District', 'Season', 'Crop_Type', 'Soil_Type', 'Irrigation_Type',
        'Year', 'Rainfall_mm', 'Avg_Temperature_C', 'Humidity_percent',
        'Fertilizer_Used_kg', 'Pesticide_Used_kg', 'Cultivated_Area_hectares'
    ]
    
    # Format input into single row DataFrame
    row = {}
    for col in required_cols:
        row[col] = input_data.get(col)
        
    df_input = pd.DataFrame([row])
    
    # Predict yield (tonnes/hectare)
    predicted_yield = float(model.predict(df_input)[0])
    
    # Ensure yield is positive and non-zero
    predicted_yield = max(0.1, round(predicted_yield, 2))
    
    area = float(input_data.get('Cultivated_Area_hectares', 1.0))
    predicted_production = round(predicted_yield * area, 2)
    
    model_name = metrics.get('best_model', 'Random Forest Regressor') if metrics else 'Random Forest Regressor'
    
    return {
        'predicted_yield': predicted_yield,
        'predicted_production': predicted_production,
        'cultivated_area': area,
        'unit_yield': 'tonnes/hectare',
        'unit_production': 'tonnes',
        'model_used': model_name
    }
