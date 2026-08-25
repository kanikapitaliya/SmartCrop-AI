import sys
import os
import json

# Ensure project root is in sys.path so backend module resolution works regardless of entry command
PROJECT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if PROJECT_ROOT not in sys.path:
    sys.path.insert(0, PROJECT_ROOT)

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional

try:
    from backend.ml.predict import predict_yield
    from backend.ml.recommendations import generate_recommendations
    from backend.utils.data_loader import get_metadata, get_analytics_data
except ModuleNotFoundError:
    from ml.predict import predict_yield
    from ml.recommendations import generate_recommendations
    from utils.data_loader import get_metadata, get_analytics_data


app = FastAPI(
    title="SmartCrop AI API",
    description="AI-Powered Crop Yield Prediction & Sustainable Farming Intelligence API",
    version="1.0.0"
)

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_DIR = os.path.join(os.path.dirname(__file__), '../models')

class PredictRequest(BaseModel):
    State: str = Field(..., json_schema_extra={"example": "Uttarakhand"})
    District: str = Field(..., json_schema_extra={"example": "Dehradun"})
    Year: int = Field(2024, json_schema_extra={"example": 2024})
    Season: str = Field(..., json_schema_extra={"example": "Kharif"})
    Crop_Type: str = Field(..., json_schema_extra={"example": "Rice"})
    Rainfall_mm: float = Field(..., json_schema_extra={"example": 1200.0})
    Avg_Temperature_C: float = Field(..., json_schema_extra={"example": 28.0})
    Humidity_percent: float = Field(..., json_schema_extra={"example": 65.0})
    Soil_Type: str = Field(..., json_schema_extra={"example": "Black"})
    Irrigation_Type: str = Field(..., json_schema_extra={"example": "Tube Well"})
    Fertilizer_Used_kg: float = Field(..., json_schema_extra={"example": 250.0})
    Pesticide_Used_kg: float = Field(..., json_schema_extra={"example": 30.0})
    Cultivated_Area_hectares: float = Field(..., json_schema_extra={"example": 2000.0})


@app.get("/")
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "SmartCrop AI API",
        "version": "1.0.0"
    }

@app.get("/api/metadata")
def metadata_endpoint():
    try:
        meta = get_metadata()
        return meta
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/predict")
def predict_endpoint(request: PredictRequest):
    try:
        input_dict = request.model_dump()
        
        # 1. ML Yield & Production Prediction
        pred_res = predict_yield(input_dict)
        predicted_yield = pred_res['predicted_yield']
        
        # 2. Smart Recommendations & Sustainability Scoring
        recs = generate_recommendations(input_dict, predicted_yield)
        
        return {
            "prediction": pred_res,
            "recommendations": recs,
            "input_summary": input_dict
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/metrics")
def metrics_endpoint():
    metrics_path = os.path.join(MODEL_DIR, 'model_metrics.json')
    if not os.path.exists(metrics_path):
        from backend.ml.train import train_and_evaluate
        train_and_evaluate()
        
    try:
        with open(metrics_path, 'r') as f:
            data = json.load(f)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/feature-importance")
def feature_importance_endpoint():
    fi_path = os.path.join(MODEL_DIR, 'feature_importance.json')
    if not os.path.exists(fi_path):
        from backend.ml.train import train_and_evaluate
        train_and_evaluate()
        
    try:
        with open(fi_path, 'r') as f:
            data = json.load(f)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/analytics")
def analytics_endpoint():
    try:
        analytics = get_analytics_data()
        return analytics
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
