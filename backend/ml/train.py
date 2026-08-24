import os
import json
import joblib
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score

DATA_PATH = os.path.join(os.path.dirname(__file__), '../../data/india_rainfall_crop_yield_2014_2024.csv')
MODEL_DIR = os.path.join(os.path.dirname(__file__), '../../models')

CAT_FEATURES = ['State', 'District', 'Season', 'Crop_Type', 'Soil_Type', 'Irrigation_Type']
NUM_FEATURES = ['Year', 'Rainfall_mm', 'Avg_Temperature_C', 'Humidity_percent', 'Fertilizer_Used_kg', 'Pesticide_Used_kg', 'Cultivated_Area_hectares']
TARGET = 'Yield_ton_per_hectare'

def train_and_evaluate():
    os.makedirs(MODEL_DIR, exist_ok=True)
    
    if not os.path.exists(DATA_PATH):
        # Fallback to root directory if data folder isn't populated
        alt_path = os.path.join(os.path.dirname(__file__), '../../india_rainfall_crop_yield_2014_2024.csv')
        df = pd.read_csv(alt_path)
    else:
        df = pd.read_csv(DATA_PATH)
        
    # Data preprocessing & cleaning:
    df = df.drop_duplicates().copy()
    
    # Feature & Target matrix
    X = df[CAT_FEATURES + NUM_FEATURES]
    y = df[TARGET]
    
    # Time-aware train/test split (Train: <= 2021, Test: >= 2022) as requested
    train_mask = df['Year'] <= 2021
    if train_mask.sum() > 0 and (~train_mask).sum() > 0:
        X_train, y_train = X[train_mask], y[train_mask]
        X_test, y_test = X[~train_mask], y[~train_mask]
        split_type = "time_aware (Train <=2021, Test >=2022)"
    else:
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        split_type = "random_split (80/20)"
        
    preprocessor = ColumnTransformer(
        transformers=[
            ('cat', OneHotEncoder(handle_unknown='ignore', sparse_output=False), CAT_FEATURES),
            ('num', StandardScaler(), NUM_FEATURES)
        ]
    )
    
    models = {
        'Linear Regression': LinearRegression(),
        'Random Forest': RandomForestRegressor(n_estimators=120, max_depth=12, random_state=42, n_jobs=-1),
        'Gradient Boosting': GradientBoostingRegressor(n_estimators=120, max_depth=5, learning_rate=0.08, random_state=42)
    }
    
    metrics_summary = {}
    fitted_pipelines = {}
    
    best_name = None
    best_score = float('inf') # MAE as ranking criteria or R2
    best_pipeline = None
    
    for name, model in models.items():
        pipe = Pipeline([
            ('preprocessor', preprocessor),
            ('model', model)
        ])
        pipe.fit(X_train, y_train)
        
        preds = pipe.predict(X_test)
        mae = float(mean_absolute_error(y_test, preds))
        rmse = float(root_mean_squared_error(y_test, preds))
        r2 = float(r2_score(y_test, preds))
        
        metrics_summary[name] = {
            'MAE': round(mae, 4),
            'RMSE': round(rmse, 4),
            'R2': round(r2, 4)
        }
        fitted_pipelines[name] = pipe
        
        # Rank by MAE
        if mae < best_score:
            best_score = mae
            best_name = name
            best_pipeline = pipe
            
    print(f"Split Strategy: {split_type}")
    for name, m in metrics_summary.items():
        print(f"Model: {name:20s} | MAE: {m['MAE']:.4f} | RMSE: {m['RMSE']:.4f} | R2: {m['R2']:.4f}")
    print(f"Best Model Selected: {best_name}")
    
    # Save Best Model Pipeline & Preprocessor
    joblib.dump(best_pipeline, os.path.join(MODEL_DIR, 'best_model.joblib'))
    joblib.dump(best_pipeline.named_steps['preprocessor'], os.path.join(MODEL_DIR, 'preprocessor.joblib'))
    
    # Extract Feature Importances if available
    feature_names = []
    ohe = best_pipeline.named_steps['preprocessor'].named_transformers_['cat']
    cat_feature_names = list(ohe.get_feature_names_out(CAT_FEATURES))
    feature_names = cat_feature_names + NUM_FEATURES
    
    feature_importance_list = []
    model_obj = best_pipeline.named_steps['model']
    if hasattr(model_obj, 'feature_importances_'):
        importances = model_obj.feature_importances_
        fi_pairs = sorted(zip(feature_names, importances), key=lambda x: x[1], reverse=True)
        # Top 15 importances
        feature_importance_list = [{'feature': f, 'importance': round(float(imp), 4)} for f, imp in fi_pairs[:15]]
    elif hasattr(model_obj, 'coef_'):
        coefs = np.abs(model_obj.coef_)
        fi_pairs = sorted(zip(feature_names, coefs), key=lambda x: x[1], reverse=True)
        feature_importance_list = [{'feature': f, 'importance': round(float(imp), 4)} for f, imp in fi_pairs[:15]]
        
    metrics_data = {
        'best_model': best_name,
        'split_type': split_type,
        'metrics': metrics_summary,
        'train_samples': int(len(X_train)),
        'test_samples': int(len(X_test))
    }
    
    with open(os.path.join(MODEL_DIR, 'model_metrics.json'), 'w') as f:
        json.dump(metrics_data, f, indent=2)
        
    with open(os.path.join(MODEL_DIR, 'feature_importance.json'), 'w') as f:
        json.dump(feature_importance_list, f, indent=2)
        
    print("All artifacts successfully saved to models/")
    return metrics_data

if __name__ == '__main__':
    train_and_evaluate()
