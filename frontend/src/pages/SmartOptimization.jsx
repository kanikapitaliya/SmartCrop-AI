import React, { useState, useEffect } from 'react';
import SustainabilityGauge from '../components/SustainabilityGauge';
import { generateRecommendations } from '../services/api';
import { Droplets, FlaskConical, Bug, Sprout, Award, Info, ArrowLeft } from 'lucide-react';

export default function SmartOptimization({ sharedPredictionData, setActiveTab }) {
  const [data, setData] = useState(sharedPredictionData?.recommendations || null);

  useEffect(() => {
    if (sharedPredictionData?.recommendations) {
      setData(sharedPredictionData.recommendations);
    }
  }, [sharedPredictionData]);

  const inputs = sharedPredictionData?.input_summary || {
    State: 'Uttarakhand',
    District: 'Dehradun',
    Season: 'Kharif',
    Crop_Type: 'Rice',
    Rainfall_mm: 1200.0,
    Irrigation_Type: 'Tube Well',
    Fertilizer_Used_kg: 250.0,
    Pesticide_Used_kg: 30.0
  };

  const predYield = sharedPredictionData?.prediction?.predicted_yield || 4.85;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>
            💧 Smart Resource Optimization & Suitability
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
            Transparent agronomic decision-support recommendations built on historical dataset benchmarks and resource balance models.
          </p>
        </div>
        <button
          className="btn-primary"
          style={{ backgroundColor: '#f1f5f9', color: 'var(--text-main)', border: '1px solid var(--border)' }}
          onClick={() => setActiveTab('predict')}
        >
          <ArrowLeft size={16} /> Adjust Input Factors
        </button>
      </div>

      {/* Selected Context Summary Bar */}
      <div className="card" style={{ backgroundColor: '#f8fafc', padding: '1rem 1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'center', fontSize: '0.9rem' }}>
        <div><strong>State/District:</strong> {inputs.State} ({inputs.District})</div>
        <div><strong>Crop:</strong> <span className="badge badge-success">{inputs.Crop_Type}</span></div>
        <div><strong>Season:</strong> {inputs.Season}</div>
        <div><strong>Rainfall:</strong> {inputs.Rainfall_mm} mm</div>
        <div><strong>Predicted Yield:</strong> <strong>{predYield} t/ha</strong></div>
      </div>

      {/* Top Section: Sustainability Gauge & Irrigation */}
      <div className="grid-2">
        {/* Sustainability Score Dial */}
        {data?.sustainability && (
          <SustainabilityGauge scoreData={data.sustainability} />
        )}

        {/* Irrigation Recommendation Card */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Droplets size={22} style={{ color: '#0284c7' }} />
              <h3 style={{ fontSize: '1.2rem' }}>Irrigation Strategy</h3>
            </div>
            <span
              className="badge"
              style={{
                backgroundColor: data?.irrigation?.requirement_level === 'Low requirement' ? '#d1fae5' : '#fef3c7',
                color: data?.irrigation?.requirement_level === 'Low requirement' ? '#047857' : '#b45309'
              }}
            >
              {data?.irrigation?.requirement_level || 'Moderate requirement'}
            </span>
          </div>

          <p style={{ fontSize: '0.95rem', color: 'var(--text-main)', lineHeight: 1.6, marginBottom: '1.25rem' }}>
            {data?.irrigation?.recommendation || 'Rainfall is relatively adequate for the selected conditions. Avoid unnecessary irrigation and monitor soil moisture.'}
          </p>

          <div style={{ backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 'var(--radius-md)', padding: '1rem', fontSize: '0.85rem' }}>
            <div style={{ fontWeight: 700, color: '#0369a1', marginBottom: '0.25rem' }}>
              Irrigation System: {inputs.Irrigation_Type}
            </div>
            <div style={{ color: '#0c4a6e' }}>
              Efficiency rating: {data?.irrigation?.score || 85.0}/100. Modern micro-irrigation (Drip/Sprinkler) conserves up to 40% more water compared to flood irrigation.
            </div>
          </div>
        </div>
      </div>

      {/* Middle Section: Input Efficiency Cards (Fertilizer & Pesticide) */}
      <div className="grid-2">
        {/* Fertilizer Efficiency */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FlaskConical size={22} style={{ color: 'var(--accent-purple)' }} />
              <h3 style={{ fontSize: '1.2rem' }}>Fertilizer Efficiency</h3>
            </div>
            <span className="badge badge-info">
              {data?.fertilizer?.status || 'Optimal Efficiency'}
            </span>
          </div>

          <div className="grid-2" style={{ marginBottom: '1rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SELECTED INPUT</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{inputs.Fertilizer_Used_kg} kg/ha</div>
            </div>
            <div style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>HISTORICAL BENCHMARK</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{data?.fertilizer?.historical_benchmark_kg || 250.0} kg/ha</div>
            </div>
          </div>

          <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.5, marginBottom: '1rem' }}>
            {data?.fertilizer?.recommendation || 'Fertilizer usage appears within standard historical limits. Consider split nutrient application.'}
          </p>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Info size={14} /> Yield to Fertilizer Ratio: <strong>{data?.fertilizer?.yield_to_fertilizer_ratio || '19.4'} kg output per kg input</strong>
          </div>
        </div>

        {/* Pesticide Efficiency */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bug size={22} style={{ color: 'var(--accent-rose)' }} />
              <h3 style={{ fontSize: '1.2rem' }}>Pesticide Efficiency</h3>
            </div>
            <span className="badge badge-neutral">
              {data?.pesticide?.status || 'Controlled Usage'}
            </span>
          </div>

          <div className="grid-2" style={{ marginBottom: '1rem' }}>
            <div style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>SELECTED INPUT</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{inputs.Pesticide_Used_kg} kg/ha</div>
            </div>
            <div style={{ padding: '0.75rem', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>HISTORICAL BENCHMARK</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{data?.pesticide?.historical_benchmark_kg || 32.5} kg/ha</div>
            </div>
          </div>

          <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.5, marginBottom: '1rem' }}>
            {data?.pesticide?.recommendation || 'Pesticide application is aligned with standard management practices. Continue monitoring for target pests.'}
          </p>

          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <Info size={14} /> Recommendation based on Integrated Pest Management (IPM) historical baselines.
          </div>
        </div>
      </div>

      {/* Bottom Section: Crop Suitability Ranking Table */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sprout size={22} style={{ color: 'var(--primary)' }} />
            <h3 style={{ fontSize: '1.25rem' }}>Data-Driven Crop Suitability Ranking</h3>
          </div>
          <span className="badge badge-info">
            Ranked for {inputs.State} — {inputs.Season} Season
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Crop Variety</th>
                <th>Historical Mean Yield</th>
                <th>Historical Max Yield</th>
                <th>Suitability Tier</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data?.crop_suitability?.rankings?.map((r) => (
                <tr
                  key={r.crop}
                  style={r.is_selected ? { backgroundColor: '#f0fdf4', fontWeight: 600 } : {}}
                >
                  <td style={{ fontWeight: 800 }}>#{r.rank}</td>
                  <td style={{ fontSize: '0.95rem' }}>{r.crop}</td>
                  <td>{r.historical_mean_yield} t/ha</td>
                  <td>{r.historical_max_yield} t/ha</td>
                  <td>
                    <span
                      className={`badge ${
                        r.suitability_tier === 'High' ? 'badge-success' : (r.suitability_tier === 'Moderate' ? 'badge-warning' : 'badge-neutral')
                      }`}
                    >
                      {r.suitability_tier} Suitability
                    </span>
                  </td>
                  <td>
                    {r.is_selected ? (
                      <span className="badge badge-success">CURRENTLY SELECTED</span>
                    ) : (
                      <span style={{ color: 'var(--text-light)', fontSize: '0.85rem' }}>Alternative Option</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div style={{ marginTop: '1rem', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
          <Info size={14} />
          <span>{data?.crop_suitability?.disclaimer || 'Historical data-driven recommendation based on actual yields in dataset.'}</span>
        </div>
      </div>
    </div>
  );
}
