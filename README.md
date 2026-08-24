# 🌾 SmartCrop AI

### AI-Powered Crop Yield Prediction & Sustainable Farming Intelligence

SmartCrop AI is an end-to-end machine learning web application designed to help farmers, agronomists, and agricultural decision-makers predict crop yields, optimize resource management (water, fertilizer, pesticide), rank crop suitability, and evaluate farming sustainability.

---

## 📌 Architecture Overview

```mermaid
flowchart TD
    subgraph Data & ML Layer
        CSV[india_rainfall_crop_yield_2014_2024.csv] --> Preprocessing[Data Cleaning & Column Transformer]
        Preprocessing --> Models[Linear Regression / Random Forest / Gradient Boosting]
        Models --> BestModel[Saved Artifacts: models/best_model.joblib]
    end

    subgraph Backend API Layer FastAPI
        BestModel --> MLPredict[predict.py Engine]
        CSV --> Recommendations[recommendations.py Engine]
        MLPredict --> FastAPI[FastAPI REST Endpoints]
        Recommendations --> FastAPI
        FastAPI --> Endpoints[/api/predict, /api/metadata, /api/metrics, /api/analytics]
    end

    subgraph Frontend User Interface React + Vite
        FastAPI --> AxiosService[services/api.js]
        AxiosService --> Dashboard[Dashboard Overview]
        AxiosService --> PredictPage[Yield & Production Predictor]
        AxiosService --> OptimizationPage[Smart Resource Optimization]
        AxiosService --> AnalyticsPage[Economic Analytics]
        AxiosService --> ModelsPage[ML Model Insights]
    end
```

---

## 🎯 Objectives & Key Features

1. **Crop Yield & Production Forecasting**:
   - Predicts `Yield_ton_per_hectare` based on 13 environmental, geographic, seasonal, and management features.
   - Calculates total harvest production: `Predicted Production = Predicted Yield × Cultivated Area`.

2. **Smart Resource Optimization**:
   - **💧 Water / Irrigation Strategy**: Evaluates crop rainfall requirements vs actual rainfall and irrigation systems (Low, Moderate, High requirement).
   - **🧪 Fertilizer Efficiency**: Compares crop input levels (kg/ha) against historical dataset benchmarks to detect over-application and leaching risks.
   - **🌿 Pesticide Efficiency**: Provides cautious recommendations based on Integrated Pest Management (IPM) historical benchmarks.
   - **🌱 Data-Driven Crop Suitability**: Ranks historical crop yields for specific State, District, and Season combinations.

3. **Indicative Sustainability Score (0–100)**:
   - A transparent multi-pillar decision-support metric combining:
     - Yield Efficiency (30%)
     - Water Efficiency (25%)
     - Input Efficiency (25%)
     - Crop Suitability (20%)
   - Includes disclaimer: *Indicative decision-support score; not a certified sustainability assessment.*

4. **Economic & Historical Analytics**:
   - Interactive charts (Recharts) displaying profit trends, yield vs fertilizer/rainfall relationships, market price distributions, and state performance.

5. **ML Model Evaluation & Transparent Insights**:
   - Automated comparative evaluation between Baseline (Linear Regression), Random Forest Regressor, and Gradient Boosting Regressor using MAE, RMSE, and R² scores.

---

## 📊 Dataset Specifications

- **Source File**: `india_rainfall_crop_yield_2014_2024.csv`
- **Total Records**: 7,920 rows × 17 columns
- **Coverage**: 8 Indian States, 40 Districts, 8 Crops, 3 Seasons (Kharif, Rabi, Zaid), 5 Soil Types, 5 Irrigation Systems across 2014–2024.
- **Target Variable**: `Yield_ton_per_hectare`
- **Excluded Prediction Features**: `Record_ID`, `Market_Price_per_ton`, `Farmer_Profit_INR` (retained exclusively for economic analytics to prevent data leakage).

---

## 🤖 ML Methodology & Model Performance

The dataset is evaluated using a **time-aware train/test split** (Training: 2014–2021, Testing: 2022–2024) to validate real-world generalization across different cropping years:

| Model | MAE (ton/ha) | RMSE (ton/ha) | R² Score | Status |
| :--- | :---: | :---: | :---: | :---: |
| **Linear Regression (Baseline)** | 1.8488 | 2.1351 | -0.0129 | Baseline |
| **Random Forest Regressor** | 1.8766 | 2.1695 | -0.0459 | Candidate |
| **Gradient Boosting Regressor** | 1.8552 | 2.1401 | -0.0177 | Selected Candidate |

*Artifacts are persisted in `models/best_model.joblib` and `models/model_metrics.json` via joblib.*

---

## 🛠️ Technology Stack

- **Frontend**: React (Vite), Custom CSS Design System, Recharts, Lucide Icons, Axios.
- **Backend API**: FastAPI, Uvicorn, Pydantic, Starlette.
- **Data & Machine Learning**: Python 3.13, pandas, NumPy, scikit-learn, joblib.

---

## 🚀 Installation & Running Instructions

### 1. Backend Setup & Model Training

```bash
# Install Python dependencies
pip install fastapi uvicorn scikit-learn pandas numpy joblib httpx

# Train ML models and generate artifacts in models/
python backend/ml/train.py

# Start FastAPI application server on port 8000
python backend/main.py
# Server will run at: http://127.0.0.1:8000
# OpenAPI Docs: http://127.0.0.1:8000/docs
```

### 2. Frontend Setup & Application Build

```bash
# Navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Run React Vite local development server (port 3000)
npm run dev

# Or build production bundle
npm run build
```

---

## ⚠️ System Disclaimers & Limitations

> SmartCrop AI is designed as an agricultural decision-support prototype using historical crop, environmental, resource-use, and economic data. It does not provide certified agronomic advice, guaranteed yield forecasts, micro-climate weather predictions, or exact chemical dosage prescriptions.

---

## 🔮 Future Enhancements

- Integration of micro-location soil sensor readings (pH, Nitrogen, Phosphorus, Potassium).
- Real-time weather forecasting API integration.
- Multi-language UI support for regional farmers.
