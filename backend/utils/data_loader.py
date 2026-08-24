import os
import pandas as pd
import numpy as np

DATA_PATH = os.path.join(os.path.dirname(__file__), '../../data/india_rainfall_crop_yield_2014_2024.csv')

_df_cache = None

def load_dataset():
    global _df_cache
    if _df_cache is None:
        if not os.path.exists(DATA_PATH):
            alt_path = os.path.join(os.path.dirname(__file__), '../../india_rainfall_crop_yield_2014_2024.csv')
            _df_cache = pd.read_csv(alt_path)
        else:
            _df_cache = pd.read_csv(DATA_PATH)
    return _df_cache

def get_metadata():
    df = load_dataset()
    
    states = sorted(list(df['State'].unique()))
    state_districts = {}
    for state in states:
        dists = sorted(list(df[df['State'] == state]['District'].unique()))
        state_districts[state] = dists
        
    seasons = sorted(list(df['Season'].unique()))
    crops = sorted(list(df['Crop_Type'].unique()))
    soil_types = sorted(list(df['Soil_Type'].unique()))
    irrigation_types = sorted(list(df['Irrigation_Type'].unique()))
    
    # Ranges for numeric input components
    feature_bounds = {
        'Rainfall_mm': {'min': float(df['Rainfall_mm'].min()), 'max': float(df['Rainfall_mm'].max()), 'default': 1100.0},
        'Avg_Temperature_C': {'min': float(df['Avg_Temperature_C'].min()), 'max': float(df['Avg_Temperature_C'].max()), 'default': 28.0},
        'Humidity_percent': {'min': float(df['Humidity_percent'].min()), 'max': float(df['Humidity_percent'].max()), 'default': 60.0},
        'Fertilizer_Used_kg': {'min': float(df['Fertilizer_Used_kg'].min()), 'max': float(df['Fertilizer_Used_kg'].max()), 'default': 250.0},
        'Pesticide_Used_kg': {'min': float(df['Pesticide_Used_kg'].min()), 'max': float(df['Pesticide_Used_kg'].max()), 'default': 30.0},
        'Cultivated_Area_hectares': {'min': float(df['Cultivated_Area_hectares'].min()), 'max': float(df['Cultivated_Area_hectares'].max()), 'default': 2500.0},
        'Year': {'min': int(df['Year'].min()), 'max': int(df['Year'].max()), 'default': 2024}
    }
    
    total_records = len(df)
    total_districts = len(df['District'].unique())
    
    return {
        'states': states,
        'state_districts': state_districts,
        'seasons': seasons,
        'crops': crops,
        'soil_types': soil_types,
        'irrigation_types': irrigation_types,
        'feature_bounds': feature_bounds,
        'summary': {
            'total_records': total_records,
            'total_states': len(states),
            'total_districts': total_districts,
            'total_crops': len(crops)
        }
    }

def get_analytics_data():
    df = load_dataset()
    
    # 1. Yearly Yield Trend
    yearly = df.groupby('Year')['Yield_ton_per_hectare'].mean().reset_index()
    yearly_trend = [{'year': int(r.Year), 'mean_yield': round(float(r.Yield_ton_per_hectare), 2)} for r in yearly.itertuples()]
    
    # 2. Crop Performance & Economic Metrics
    crop_stats = df.groupby('Crop_Type').agg({
        'Yield_ton_per_hectare': 'mean',
        'Cultivated_Area_hectares': 'mean',
        'Market_Price_per_ton': 'mean',
        'Farmer_Profit_INR': 'mean',
        'Fertilizer_Used_kg': 'mean'
    }).reset_index()
    
    crop_performance = []
    for r in crop_stats.itertuples():
        crop_performance.append({
            'crop': r.Crop_Type,
            'mean_yield': round(float(r.Yield_ton_per_hectare), 2),
            'avg_production': round(float(r.Yield_ton_per_hectare * r.Cultivated_Area_hectares), 2),
            'avg_market_price': round(float(r.Market_Price_per_ton), 2),
            'avg_profit': round(float(r.Farmer_Profit_INR), 2),
            'avg_fertilizer': round(float(r.Fertilizer_Used_kg), 2)
        })
        
    # 3. State Yield & Profit Comparison
    state_stats = df.groupby('State').agg({
        'Yield_ton_per_hectare': 'mean',
        'Farmer_Profit_INR': 'mean',
        'Rainfall_mm': 'mean'
    }).reset_index().sort_values(by='Yield_ton_per_hectare', ascending=False)
    
    state_comparison = [{
        'state': r.State,
        'mean_yield': round(float(r.Yield_ton_per_hectare), 2),
        'avg_profit': round(float(r.Farmer_Profit_INR), 2),
        'avg_rainfall': round(float(r.Rainfall_mm), 1)
    } for r in state_stats.itertuples()]
    
    # 4. Season Performance
    season_stats = df.groupby('Season').agg({
        'Yield_ton_per_hectare': 'mean',
        'Farmer_Profit_INR': 'mean'
    }).reset_index()
    season_performance = [{
        'season': r.Season,
        'mean_yield': round(float(r.Yield_ton_per_hectare), 2),
        'avg_profit': round(float(r.Farmer_Profit_INR), 2)
    } for r in season_stats.itertuples()]
    
    # 5. Scatter / Binned relationships (Yield vs Rainfall and Yield vs Fertilizer)
    df_sample = df.sample(n=min(300, len(df)), random_state=42)
    scatter_yield_rainfall = [{
        'rainfall': round(float(r.Rainfall_mm), 1),
        'yield': round(float(r.Yield_ton_per_hectare), 2),
        'crop': r.Crop_Type
    } for r in df_sample.itertuples()]
    
    scatter_yield_fertilizer = [{
        'fertilizer': round(float(r.Fertilizer_Used_kg), 1),
        'yield': round(float(r.Yield_ton_per_hectare), 2),
        'crop': r.Crop_Type
    } for r in df_sample.itertuples()]
    
    return {
        'yearly_trend': yearly_trend,
        'crop_performance': crop_performance,
        'state_comparison': state_comparison,
        'season_performance': season_performance,
        'scatter_yield_rainfall': scatter_yield_rainfall,
        'scatter_yield_fertilizer': scatter_yield_fertilizer
    }
