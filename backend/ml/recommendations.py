import os
import pandas as pd
import numpy as np

DATA_PATH = os.path.join(os.path.dirname(__file__), '../../data/india_rainfall_crop_yield_2014_2024.csv')

_df_cache = None

def get_dataset():
    global _df_cache
    if _df_cache is None:
        if not os.path.exists(DATA_PATH):
            alt_path = os.path.join(os.path.dirname(__file__), '../../india_rainfall_crop_yield_2014_2024.csv')
            _df_cache = pd.read_csv(alt_path)
        else:
            _df_cache = pd.read_csv(DATA_PATH)
    return _df_cache

# Benchmark average rainfall ranges by crop (mm)
CROP_RAINFALL_BENCHMARKS = {
    'Rice': {'min': 1000, 'max': 1800, 'ideal': 1400},
    'Wheat': {'min': 400, 'max': 900, 'ideal': 650},
    'Maize': {'min': 500, 'max': 1000, 'ideal': 750},
    'Cotton': {'min': 600, 'max': 1200, 'ideal': 900},
    'Millets': {'min': 350, 'max': 750, 'ideal': 550},
    'Sugarcane': {'min': 1200, 'max': 2200, 'ideal': 1700},
    'Barley': {'min': 400, 'max': 800, 'ideal': 600},
    'Pulses': {'min': 400, 'max': 800, 'ideal': 600}
}

def generate_recommendations(inputs: dict, predicted_yield: float):
    df = get_dataset()
    
    crop = inputs.get('Crop_Type', 'Rice')
    state = inputs.get('State', 'Uttarakhand')
    district = inputs.get('District', 'Dehradun')
    season = inputs.get('Season', 'Kharif')
    rainfall = float(inputs.get('Rainfall_mm', 1000))
    irrigation = inputs.get('Irrigation_Type', 'Tube Well')
    fertilizer = float(inputs.get('Fertilizer_Used_kg', 250))
    pesticide = float(inputs.get('Pesticide_Used_kg', 30))
    
    # 1. Water / Irrigation Recommendation
    bench = CROP_RAINFALL_BENCHMARKS.get(crop, {'min': 500, 'max': 1200, 'ideal': 850})
    if rainfall < bench['min']:
        water_req = "High requirement"
        water_explanation = f"Rainfall ({rainfall:.1f} mm) is lower than optimal for {crop} (recommended {bench['min']}-{bench['max']} mm). Supplemental irrigation via {irrigation} is strongly required during critical vegetative stages."
        water_score = 60.0 if irrigation in ['Drip', 'Sprinkler'] else 40.0
    elif rainfall <= bench['max']:
        water_req = "Moderate requirement"
        water_explanation = f"Rainfall ({rainfall:.1f} mm) is adequate for {crop}. Supplemental irrigation should be scheduled efficiently according to soil moisture checks."
        water_score = 90.0 if irrigation in ['Drip', 'Sprinkler'] else 75.0
    else:
        water_req = "Low requirement"
        water_explanation = f"Rainfall ({rainfall:.1f} mm) is relatively abundant for the selected conditions. Avoid unnecessary irrigation to prevent waterlogging and soil nutrient leaching."
        water_score = 95.0 if irrigation in ['Drip', 'Sprinkler', 'Rain-fed'] else 80.0
        
    # 2. Fertilizer Efficiency
    crop_df = df[df['Crop_Type'] == crop]
    avg_fert = crop_df['Fertilizer_Used_kg'].mean() if len(crop_df) > 0 else 250.0
    fert_eff_ratio = round((predicted_yield * 1000) / max(fertilizer, 1), 2)  # kg output per kg fert
    
    if fertilizer > avg_fert * 1.2:
        fert_status = "High Usage / Action Needed"
        fert_explanation = f"Fertilizer application ({fertilizer:.1f} kg/ha) is higher than historical benchmark ({avg_fert:.1f} kg/ha) for {crop}. Consider split-dose application and soil nutrient testing to avoid excess input costs."
        fert_score = 55.0
    elif fertilizer < avg_fert * 0.8:
        fert_status = "Sub-optimal Usage"
        fert_explanation = f"Fertilizer application ({fertilizer:.1f} kg/ha) is below average ({avg_fert:.1f} kg/ha). Ensure balanced macro (NPK) and micronutrient availability to realize full yield potential."
        fert_score = 70.0
    else:
        fert_status = "Optimal Efficiency"
        fert_explanation = f"Fertilizer application is within optimal historical range for {crop}. Yield to fertilizer ratio is {fert_eff_ratio} kg output per kg input."
        fert_score = 90.0
        
    # 3. Pesticide Efficiency
    avg_pest = crop_df['Pesticide_Used_kg'].mean() if len(crop_df) > 0 else 32.0
    if pesticide > avg_pest * 1.25:
        pest_status = "High Chemical Reliance"
        pest_explanation = f"Pesticide usage ({pesticide:.1f} kg/ha) exceeds historical baseline ({avg_pest:.1f} kg/ha). Adopt Integrated Pest Management (IPM), crop rotation, and bio-pesticides to preserve soil health."
        pest_score = 50.0
    else:
        pest_status = "Controlled Usage"
        pest_explanation = f"Pesticide usage ({pesticide:.1f} kg/ha) is controlled and within standard management thresholds for {crop}."
        pest_score = 88.0
        
    # 4. Data-Driven Crop Suitability Ranking
    # Filter historical dataset by State and Season (or District if enough samples)
    matched_df = df[(df['State'] == state) & (df['Season'] == season)]
    if len(matched_df) < 5:
        matched_df = df[df['State'] == state]
    if len(matched_df) < 5:
        matched_df = df
        
    suitability_summary = matched_df.groupby('Crop_Type')['Yield_ton_per_hectare'].agg(['mean', 'max', 'count']).reset_index()
    suitability_summary = suitability_summary.sort_values(by='mean', ascending=False)
    
    crop_rankings = []
    selected_crop_rank = 1
    selected_crop_score = 80.0
    
    for idx, r in enumerate(suitability_summary.itertuples(), 1):
        c_name = r.Crop_Type
        avg_y = round(r.mean, 2)
        if c_name == crop:
            selected_crop_rank = idx
            
        crop_rankings.append({
            'rank': idx,
            'crop': c_name,
            'historical_mean_yield': avg_y,
            'historical_max_yield': round(r.max, 2),
            'is_selected': (c_name == crop),
            'suitability_tier': 'High' if idx <= 3 else ('Moderate' if idx <= 6 else 'Low')
        })
        
    # Calculate crop suitability pillar score (20%)
    if selected_crop_rank == 1:
        suitability_pillar_score = 100.0
    elif selected_crop_rank <= 3:
        suitability_pillar_score = 85.0
    elif selected_crop_rank <= 6:
        suitability_pillar_score = 70.0
    else:
        suitability_pillar_score = 55.0
        
    # 5. Sustainability Score Calculation (0-100)
    # Pillars:
    # Yield efficiency: 30%
    # Water efficiency: 25%
    # Input efficiency (Fert & Pest): 25%
    # Crop suitability: 20%
    
    max_crop_yield = crop_df['Yield_ton_per_hectare'].max() if len(crop_df) > 0 else 8.5
    yield_pillar_score = min(100.0, (predicted_yield / max_crop_yield) * 100.0)
    input_pillar_score = (fert_score + pest_score) / 2.0
    
    sustainability_score = round(
        (yield_pillar_score * 0.30) +
        (water_score * 0.25) +
        (input_pillar_score * 0.25) +
        (suitability_pillar_score * 0.20),
        1
    )
    sustainability_score = max(10.0, min(100.0, sustainability_score))
    
    return {
        'irrigation': {
            'requirement_level': water_req,
            'recommendation': water_explanation,
            'irrigation_type_used': irrigation,
            'score': round(water_score, 1)
        },
        'fertilizer': {
            'status': fert_status,
            'recommendation': fert_explanation,
            'input_kg_per_ha': fertilizer,
            'historical_benchmark_kg': round(avg_fert, 1),
            'yield_to_fertilizer_ratio': fert_eff_ratio,
            'score': round(fert_score, 1)
        },
        'pesticide': {
            'status': pest_status,
            'recommendation': pest_explanation,
            'input_kg_per_ha': pesticide,
            'historical_benchmark_kg': round(avg_pest, 1),
            'score': round(pest_score, 1)
        },
        'crop_suitability': {
            'rankings': crop_rankings,
            'selected_crop_rank': selected_crop_rank,
            'disclaimer': 'Historical data-driven recommendation based on actual yields in dataset.'
        },
        'sustainability': {
            'score': sustainability_score,
            'disclaimer': 'Indicative decision-support score; not a certified sustainability assessment.',
            'breakdown': {
                'yield_efficiency': {'weight': '30%', 'score': round(yield_pillar_score, 1)},
                'water_efficiency': {'weight': '25%', 'score': round(water_score, 1)},
                'input_efficiency': {'weight': '25%', 'score': round(input_pillar_score, 1)},
                'crop_suitability': {'weight': '20%', 'score': round(suitability_pillar_score, 1)}
            }
        }
    }
