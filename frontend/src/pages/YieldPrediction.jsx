import React, { useState, useEffect } from 'react';
import { getMetadata, predictYield } from '../services/api';
import StatCard from '../components/StatCard';
import SustainabilityGauge from '../components/SustainabilityGauge';
import { Sprout, Calculator, Cpu, Droplets, CheckCircle, ArrowRight, RefreshCw, AlertCircle } from 'lucide-react';

export default function YieldPrediction({ setActiveTab, setSharedPredictionData }) {
  const [metadata, setMetadata] = useState(null);
  const [loadingMeta, setLoadingMeta] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    State: 'Uttarakhand',
    District: 'Dehradun',
    Year: 2024,
    Season: 'Kharif',
    Crop_Type: 'Rice',
    Rainfall_mm: 1200.0,
    Avg_Temperature_C: 28.0,
    Humidity_percent: 65.0,
    Soil_Type: 'Black',
    Irrigation_Type: 'Tube Well',
    Fertilizer_Used_kg: 250.0,
    Pesticide_Used_kg: 30.0,
    Cultivated_Area_hectares: 100.0
  });

  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [predictionResult, setPredictionResult] = useState(null);
  const [predicting, setPredicting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    async function initMeta() {
      try {
        const meta = await getMetadata();
        setMetadata(meta);
        if (meta.state_districts && meta.state_districts['Uttarakhand']) {
          setAvailableDistricts(meta.state_districts['Uttarakhand']);
        }
      } catch (err) {
        console.error('Failed to load metadata:', err);
      } finally {
        setLoadingMeta(false);
      }
    }
    initMeta();
  }, []);

  // Update district dropdown when state changes
  const handleStateChange = (e) => {
    const newState = e.target.value;
    const dists = metadata?.state_districts?.[newState] || [];
    setAvailableDistricts(dists);
    setFormData(prev => ({
      ...prev,
      State: newState,
      District: dists.length > 0 ? dists[0] : ''
    }));
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name.includes('_mm') || name.includes('_C') || name.includes('_percent') || name.includes('_kg') || name.includes('_hectares') || name === 'Year'
        ? (value === '' ? '' : Number(value))
        : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setPredicting(true);
    setErrorMsg(null);

    try {
      const res = await predictYield(formData);
      setPredictionResult(res);
      if (setSharedPredictionData) {
        setSharedPredictionData(res);
      }
    } catch (err) {
      console.error('Prediction API Error:', err);
      setErrorMsg('Failed to fetch prediction from server. Please check backend connection.');
    } finally {
      setPredicting(false);
    }
  };

  if (loadingMeta) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '1.5rem' }}>Loading Prediction Engine Controls...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>🌾 Crop Yield & Production Predictor</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Enter environmental, soil, crop, and management inputs to forecast expected yield and total harvest production.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '2rem' }}>
        {/* Input Form Panel */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
            <Calculator size={20} style={{ color: 'var(--primary)' }} />
            <h3 style={{ fontSize: '1.15rem' }}>Farmer Input Parameters</h3>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Location & Crop Selection */}
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">State</label>
                <select className="form-select" name="State" value={formData.State} onChange={handleStateChange}>
                  {metadata?.states?.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">District</label>
                <select className="form-select" name="District" value={formData.District} onChange={handleInputChange}>
                  {availableDistricts.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">Crop</label>
                <select className="form-select" name="Crop_Type" value={formData.Crop_Type} onChange={handleInputChange}>
                  {metadata?.crops?.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Season</label>
                <select className="form-select" name="Season" value={formData.Season} onChange={handleInputChange}>
                  {metadata?.seasons?.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Year</label>
                <input
                  type="number"
                  className="form-input"
                  name="Year"
                  value={formData.Year}
                  min={2014}
                  max={2030}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Environmental Conditions */}
            <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: '0.75rem' }}>
                🌧️ Weather & Soil Parameters
              </div>

              <div className="grid-3" style={{ marginBottom: '0.75rem' }}>
                <div className="form-group">
                  <label className="form-label">Rainfall (mm)</label>
                  <input
                    type="number"
                    step="10"
                    className="form-input"
                    name="Rainfall_mm"
                    value={formData.Rainfall_mm}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Avg Temp (°C)</label>
                  <input
                    type="number"
                    step="0.5"
                    className="form-input"
                    name="Avg_Temperature_C"
                    value={formData.Avg_Temperature_C}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Humidity (%)</label>
                  <input
                    type="number"
                    step="1"
                    className="form-input"
                    name="Humidity_percent"
                    value={formData.Humidity_percent}
                    onChange={handleInputChange}
                  />
                </div>
              </div>

              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Soil Type</label>
                  <select className="form-select" name="Soil_Type" value={formData.Soil_Type} onChange={handleInputChange}>
                    {metadata?.soil_types?.map(st => <option key={st} value={st}>{st}</option>)}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Irrigation System</label>
                  <select className="form-select" name="Irrigation_Type" value={formData.Irrigation_Type} onChange={handleInputChange}>
                    {metadata?.irrigation_types?.map(it => <option key={it} value={it}>{it}</option>)}
                  </select>
                </div>
              </div>
            </div>

            {/* Field Inputs & Management */}
            <div className="grid-3">
              <div className="form-group">
                <label className="form-label">Fertilizer (kg/ha)</label>
                <input
                  type="number"
                  step="5"
                  className="form-input"
                  name="Fertilizer_Used_kg"
                  value={formData.Fertilizer_Used_kg}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Pesticide (kg/ha)</label>
                <input
                  type="number"
                  step="1"
                  className="form-input"
                  name="Pesticide_Used_kg"
                  value={formData.Pesticide_Used_kg}
                  onChange={handleInputChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Field Area (ha)</label>
                <input
                  type="number"
                  step="1"
                  className="form-input"
                  name="Cultivated_Area_hectares"
                  value={formData.Cultivated_Area_hectares}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {errorMsg && (
              <div style={{ padding: '0.75rem', backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: 'var(--radius-sm)', color: '#991b1b', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={16} />
                <span>{errorMsg}</span>
              </div>
            )}

            <button type="submit" className="btn-primary" style={{ marginTop: '0.5rem', width: '100%', padding: '0.875rem' }} disabled={predicting}>
              {predicting ? (
                <>
                  <RefreshCw className="animate-spin" size={18} /> Calculating Prediction...
                </>
              ) : (
                <>
                  <Sprout size={18} /> Predict Crop Yield & Production
                </>
              )}
            </button>
          </form>
        </div>

        {/* Prediction Results Display Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {predictionResult ? (
            <>
              {/* Highlight Output Cards */}
              <div
                className="card"
                style={{
                  background: 'linear-gradient(135deg, #ffffff 0%, #ecfdf5 100%)',
                  border: '2px solid #a7f3d0'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle size={22} style={{ color: 'var(--primary)' }} />
                    <h3 style={{ fontSize: '1.25rem' }}>Prediction Results</h3>
                  </div>
                  <span className="badge badge-success">
                    <Cpu size={12} /> {predictionResult.prediction.model_used}
                  </span>
                </div>

                <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
                  <div style={{ padding: '1.25rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                      PREDICTED YIELD
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary-dark)', fontFamily: 'var(--font-heading)' }}>
                      {predictionResult.prediction.predicted_yield}
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                      tonnes / hectare
                    </div>
                  </div>

                  <div style={{ padding: '1.25rem', backgroundColor: '#ffffff', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', textAlign: 'center' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
                      TOTAL PRODUCTION
                    </div>
                    <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--accent-amber)', fontFamily: 'var(--font-heading)' }}>
                      {predictionResult.prediction.predicted_production.toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                      total tonnes ({formData.Cultivated_Area_hectares} ha)
                    </div>
                  </div>
                </div>

                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', backgroundColor: '#ffffff', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid #e2e8f0' }}>
                  <strong>Calculation formula:</strong> Predicted Production = {predictionResult.prediction.predicted_yield} t/ha × {formData.Cultivated_Area_hectares} ha = <strong>{predictionResult.prediction.predicted_production} tonnes</strong>.
                </div>
              </div>

              {/* Sustainability Score Gauge */}
              <SustainabilityGauge scoreData={predictionResult.recommendations.sustainability} />

              {/* Action Banner to Optimization */}
              <div
                className="card"
                style={{
                  backgroundColor: '#f0fdf4',
                  border: '1px dashed var(--primary)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
              >
                <div>
                  <h4 style={{ fontSize: '1rem', color: 'var(--primary-dark)', marginBottom: '0.25rem' }}>
                    💧 Smart Resource Recommendations Ready
                  </h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    View irrigation, fertilizer, pesticide benchmarks, and crop suitability rankings for this run.
                  </p>
                </div>
                <button
                  className="btn-primary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', flexShrink: 0 }}
                  onClick={() => setActiveTab('optimization')}
                >
                  View Details <ArrowRight size={16} />
                </button>
              </div>
            </>
          ) : (
            <div
              className="card"
              style={{
                textAlign: 'center',
                padding: '4rem 2rem',
                backgroundColor: '#ffffff',
                border: '2px dashed #cbd5e1'
              }}
            >
              <Sprout size={48} style={{ color: '#cbd5e1', margin: '0 auto 1rem' }} />
              <h3 style={{ fontSize: '1.25rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                No Prediction Generated Yet
              </h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-light)', maxWidth: '340px', margin: '0 auto' }}>
                Fill out the form parameters on the left and click <strong>Predict Crop Yield</strong> to generate real ML forecasts and smart farming metrics.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
