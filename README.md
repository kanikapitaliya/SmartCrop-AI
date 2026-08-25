# 🌾 SmartCrop AI

### AI-Powered Crop Yield Prediction & Sustainable Farming Intelligence

**SmartCrop AI** is a full-stack machine learning application that turns agricultural data into practical farming insights.

Instead of stopping at *"What will the crop yield be?"*, SmartCrop AI goes a step further:

> **How can farmers use available land, water and agricultural inputs more efficiently while choosing suitable crops?**

The system combines **machine learning, agricultural analytics and rule-based decision support** to predict crop yield and provide resource-aware recommendations.

---

## 🌱 What SmartCrop AI Does

### 1. 🌾 Crop Yield Prediction

Predicts:

* Expected crop yield in tonnes/hectare
* Expected total production based on cultivated area

The prediction uses historical agricultural, environmental and farm-management information.

### 2. 💧 Smart Resource Optimization

Analyses resource usage and provides recommendations for:

* Irrigation
* Fertilizer efficiency
* Pesticide efficiency

Recommendations are based on historical patterns in the dataset rather than arbitrary fixed values.

### 3. 🌱 Crop Suitability

Ranks crops based on their historical yield performance for the selected:

* State
* Season
* Region

This provides a data-driven starting point for crop selection.

### 4. ♻️ Sustainability Score

Generates an **Indicative Sustainability Score (0–100)** based on:

* Yield efficiency
* Water efficiency
* Input efficiency
* Crop suitability

The score is designed as a transparent decision-support metric and is **not a certified agricultural sustainability index**.

### 5. 📊 Agricultural & Economic Analytics

The application provides interactive insights into:

* Crop performance
* Yield trends
* State-wise performance
* Rainfall relationships
* Fertilizer usage
* Market prices
* Farmer profit
* Resource usage patterns

### 6. 🤖 ML Model Insights

Multiple regression models are evaluated and compared using:

* MAE
* RMSE
* R²

The application also provides feature-importance analysis to show which variables the trained model relies on most strongly.

---

# 🧠 How It Works

```text
                    AGRICULTURAL DATA
                           │
                           ▼
                Data Cleaning & Processing
                           │
                           ▼
                 Feature Engineering
                           │
                           ▼
              ┌────────────────────────┐
              │     ML MODEL LAYER     │
              │                        │
              │ Linear Regression      │
              │ Random Forest          │
              │ Gradient Boosting       │
              └────────────┬───────────┘
                           │
                           ▼
                    Predicted Yield
                           │
                           ▼
                 Predicted Production
                           │
             ┌─────────────┼─────────────┐
             ▼             ▼             ▼
         Irrigation    Input Usage   Crop Suitability
         Analysis      Analysis         Ranking
             │             │             │
             └─────────────┼─────────────┘
                           ▼
                 Sustainability Score
                           │
                           ▼
                  Smart Farming Insights
```

---

# 📊 Dataset

The application uses:

`india_rainfall_crop_yield_2014_2024.csv`

The dataset contains agricultural records covering **2014–2024** and includes variables related to:

| Category    | Variables                       |
| ----------- | ------------------------------- |
| Location    | State, District                 |
| Time        | Year, Season                    |
| Crop        | Crop Type                       |
| Weather     | Rainfall, Temperature, Humidity |
| Soil        | Soil Type                       |
| Irrigation  | Irrigation Type                 |
| Farm Inputs | Fertilizer, Pesticide           |
| Farm Size   | Cultivated Area                 |
| Yield       | Yield per hectare               |
| Economics   | Market Price, Farmer Profit     |

### Prediction Target

```text
Yield_ton_per_hectare
```

### Prediction Features

The ML pipeline uses available geographic, environmental, seasonal and farm-management variables.

Economic variables such as market price and farmer profit are kept separate from the yield prediction model to reduce the risk of target leakage and are instead used for analytics.

---

# 🤖 Machine Learning

SmartCrop AI compares three regression approaches:

### Linear Regression

Used as the baseline model.

### Random Forest Regressor

Captures nonlinear relationships between agricultural and environmental variables.

### Gradient Boosting Regressor

Provides another nonlinear ensemble approach for comparison.

Models are evaluated using:

```text
MAE
RMSE
R²
```

A time-aware evaluation strategy is used where possible so that later agricultural years can be evaluated against earlier years.

The best-performing model is persisted and used by the application for inference.

---

# 💡 Decision-Support Layer

The ML prediction is only one part of SmartCrop AI.

The application builds a second layer of interpretable recommendations around the prediction.

### Water

Rainfall and irrigation information are used to identify whether the selected conditions indicate relatively low, moderate or high irrigation requirements.

### Fertilizer

Current fertilizer usage is compared with historical crop-level benchmarks to identify potentially inefficient input usage.

### Pesticide

Pesticide usage is evaluated against historical patterns and accompanied by cautious Integrated Pest Management recommendations.

### Crop Suitability

Historical crop yields are used to rank alternative crops for the selected region and season.

This makes SmartCrop AI a **decision-support system rather than simply a prediction model**.

---

# ♻️ Sustainability

The sustainability component combines four pillars:

```text
Yield Efficiency       30%
Water Efficiency       25%
Input Efficiency       25%
Crop Suitability       20%
```

The resulting score is displayed from **0–100**.

> **Important:** This is an indicative project-level metric intended to support comparison and decision-making. It is not an officially certified sustainability assessment.

---

# 🖥️ Application

SmartCrop AI is built as a full-stack web application.

### Frontend

* React
* Vite
* Recharts
* Lucide Icons
* Custom CSS design system

### Backend

* FastAPI
* Uvicorn
* Pydantic

### Machine Learning

* Python
* pandas
* NumPy
* scikit-learn
* joblib

### Architecture

```text
React Frontend
      │
      │ REST API
      ▼
FastAPI Backend
      │
      ├── ML Prediction
      ├── Recommendations
      ├── Analytics
      └── Model Insights
             │
             ▼
      Saved ML Artifacts
             │
             ▼
       Agricultural Dataset
```

---

# 📁 Project Structure

```text
SmartCrop-AI/
│
├── backend/
│   ├── main.py
│   ├── ml/
│   │   ├── train.py
│   │   ├── predict.py
│   │   └── recommendations.py
│   └── utils/
│       └── data_loader.py
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
│
├── data/
│   └── india_rainfall_crop_yield_2014_2024.csv
│
├── models/
│   ├── best_model.joblib
│   ├── preprocessor.joblib
│   ├── model_metrics.json
│   └── feature_importance.json
│
├── requirements.txt
└── README.md
```

---

# 🚀 Running the Project

## 1. Backend

From the project root:

```bash
pip install fastapi uvicorn scikit-learn pandas numpy joblib httpx
```

Train the models:

```bash
python backend/ml/train.py
```

Start the API:

```bash
python backend/main.py
```

The backend runs on:

```text
http://127.0.0.1:8000
```

FastAPI documentation:

```text
http://127.0.0.1:8000/docs
```

---

## 2. Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Then open the local URL displayed by Vite, typically:

```text
http://localhost:3000
```

---

# 🎯 Project Objective

The core objective of SmartCrop AI is to demonstrate how machine learning can be combined with interpretable agricultural analytics to support smarter farming decisions.

The project moves through three levels:

```text
PREDICT
   ↓
What yield can be expected?

OPTIMIZE
   ↓
How efficiently are water and farm inputs being used?

DECIDE
   ↓
Which farming option appears more suitable based on historical data?
```

This transforms a conventional crop-yield prediction problem into a broader **smart agriculture decision-support system**.

---

# ⚠️ Limitations

SmartCrop AI is a prototype and should not be treated as a replacement for professional agronomic advice.

The system does not currently provide:

* Guaranteed yield forecasts
* Real-time weather prediction
* Exact irrigation quantities
* Exact fertilizer dosage prescriptions
* Real-time IoT sensor readings
* Certified sustainability assessments
* Causal conclusions from model feature importance

The recommendations are based on historical patterns and are intended for **educational and decision-support purposes**.

---

# 🔮 Future Improvements

Potential extensions include:

* Real-time weather API integration
* Soil N/P/K and pH sensor integration
* Localized weather and soil data
* Satellite-based crop monitoring
* Disease detection using computer vision
* Explainable AI using SHAP
* More advanced yield forecasting models
* Regional/language support for farmers
* Mobile deployment
* Real-time IoT-based resource monitoring

---

## 🌾 Smart Farming, Powered by Data

**SmartCrop AI** brings together prediction, resource optimization and agricultural intelligence in one system.

> **Predict better. Optimize resources. Farm smarter.**
