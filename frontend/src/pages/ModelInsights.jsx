import React, { useState, useEffect } from 'react';
import { getMetrics, getFeatureImportance } from '../services/api';
import StatCard from '../components/StatCard';
import { Cpu, Award, BarChart3, ShieldCheck, Layers, GitBranch } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function ModelInsights() {
  const [metrics, setMetrics] = useState(null);
  const [featureImportance, setFeatureImportance] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadModelData() {
      try {
        const [metRes, fiRes] = await Promise.all([
          getMetrics(),
          getFeatureImportance()
        ]);
        setMetrics(metRes);
        setFeatureImportance(fiRes);
      } catch (err) {
        console.error('Failed to load model insights:', err);
      } finally {
        setLoading(false);
      }
    }
    loadModelData();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '1.5rem' }}>Loading Machine Learning Evaluation & Feature Importance...</div>
      </div>
    );
  }

  const bestModelName = metrics?.best_model || 'Random Forest';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>
          🤖 Machine Learning Model Insights & Comparison
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Performance evaluation of Baseline (Linear Regression) against Random Forest Regressor and Gradient Boosting Regressor trained on 7,920 records.
        </p>
      </div>

      {/* Model Metrics Cards */}
      <div className="grid-3">
        {metrics?.metrics && Object.entries(metrics.metrics).map(([mName, mVals]) => {
          const isBest = mName === bestModelName;
          return (
            <div
              key={mName}
              className="card"
              style={isBest ? { border: '2px solid var(--primary)', backgroundColor: '#f0fdf4' } : {}}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '1.15rem' }}>{mName}</h3>
                {isBest ? (
                  <span className="badge badge-success">
                    <Award size={12} /> BEST MODEL
                  </span>
                ) : (
                  <span className="badge badge-neutral">CANDIDATE</span>
                )}
              </div>

              <div className="grid-3" style={{ textAlign: 'center', margin: '1rem 0' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>MAE</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{mVals.MAE}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>RMSE</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800 }}>{mVals.RMSE}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>R² SCORE</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary)' }}>{mVals.R2}</div>
                </div>
              </div>

              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: '0.5rem' }}>
                Target: <strong>Yield_ton_per_hectare</strong>
              </div>
            </div>
          );
        })}
      </div>

      {/* Feature Importance Chart */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <BarChart3 size={20} style={{ color: 'var(--primary)' }} />
          <h3 style={{ fontSize: '1.25rem' }}>Top Feature Importances ({bestModelName})</h3>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          Relative contribution of environmental conditions, management inputs, location, and crop types toward yield prediction.
        </p>

        <div style={{ width: '100%', height: '380px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={featureImportance}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 140, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis type="number" stroke="#64748b" />
              <YAxis type="category" dataKey="feature" stroke="#64748b" tick={{ fontSize: 12 }} />
              <Tooltip
                formatter={(val) => [val, 'Importance Score']}
                contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
              <Bar dataKey="importance" fill="#059669" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pipeline Architecture Specs */}
      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <Layers size={20} style={{ color: 'var(--accent-purple)' }} />
            <h3 style={{ fontSize: '1.15rem' }}>Preprocessing & Feature Encoding</h3>
          </div>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.8 }}>
            <li><strong>Categorical Features:</strong> OneHotEncoder with <code>handle_unknown='ignore'</code> (State, District, Season, Crop_Type, Soil_Type, Irrigation_Type).</li>
            <li><strong>Numerical Features:</strong> StandardScaler normalization (Year, Rainfall_mm, Avg_Temperature_C, Humidity_percent, Fertilizer_Used_kg, Pesticide_Used_kg, Cultivated_Area_hectares).</li>
            <li><strong>Target Variable:</strong> <code>Yield_ton_per_hectare</code> (float float64).</li>
            <li><strong>Excluded Variables:</strong> <code>Record_ID</code>, <code>Market_Price_per_ton</code>, <code>Farmer_Profit_INR</code> (retained exclusively for economic analytics to prevent data leakage).</li>
          </ul>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <GitBranch size={20} style={{ color: '#0284c7' }} />
            <h3 style={{ fontSize: '1.15rem' }}>Evaluation Strategy & Persistence</h3>
          </div>
          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.8 }}>
            <li><strong>Split Strategy:</strong> {metrics?.split_type || 'time_aware (Train <=2021, Test >=2022)'}.</li>
            <li><strong>Training Samples:</strong> {metrics?.train_samples || 5760} records (2014–2021).</li>
            <li><strong>Testing Samples:</strong> {metrics?.test_samples || 2160} records (2022–2024).</li>
            <li><strong>Artifact Persistence:</strong> Model pipeline saved to <code>models/best_model.joblib</code> via joblib for fast production inference without retraining.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
