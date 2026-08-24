import React from 'react';
import { Leaf, Award, Info } from 'lucide-react';

export default function SustainabilityGauge({ scoreData }) {
  if (!scoreData) return null;

  const { score, disclaimer, breakdown } = scoreData;

  // Determine score color tier
  let badgeColor = '#059669'; // Emerald
  let tierLabel = 'High Sustainability';

  if (score < 50) {
    badgeColor = '#e11d48';
    tierLabel = 'Low Efficiency / Action Needed';
  } else if (score < 75) {
    badgeColor = '#d97706';
    tierLabel = 'Moderate Sustainability';
  }

  // Calculate SVG arc parameters for gauge
  const radius = 70;
  const strokeWidth = 14;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  // Semi-circle gauge (180 deg)
  const strokeDashoffset = circumference - (score / 100) * (circumference / 2);

  return (
    <div className="card" style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f0fdf4 100%)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Leaf className="text-emerald-600" size={24} style={{ color: 'var(--primary)' }} />
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Sustainability Score</h3>
        </div>
        <span
          className="badge"
          style={{ backgroundColor: `${badgeColor}15`, color: badgeColor, border: `1px solid ${badgeColor}40` }}
        >
          {tierLabel}
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr', gap: '1.5rem', alignItems: 'center' }}>
        {/* Semi-circle visual gauge */}
        <div style={{ textAlign: 'center', position: 'relative' }}>
          <svg height="120" width="160" viewBox="0 0 160 100" style={{ overflow: 'visible' }}>
            {/* Background Arc */}
            <path
              d="M 10 90 A 70 70 0 0 1 150 90"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
            />
            {/* Value Arc */}
            <path
              d="M 10 90 A 70 70 0 0 1 150 90"
              fill="none"
              stroke={badgeColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={`${circumference / 2} ${circumference / 2}`}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: 'stroke-dashoffset 0.8s ease' }}
            />
          </svg>
          <div style={{ position: 'absolute', bottom: '10px', left: '0', right: '0' }}>
            <div style={{ fontSize: '2.25rem', fontWeight: 800, color: badgeColor, fontFamily: 'var(--font-heading)', lineHeight: 1 }}>
              {score}
            </div>
            <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>OUT OF 100</div>
          </div>
        </div>

        {/* Component Breakdown Bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {breakdown && Object.entries(breakdown).map(([key, item]) => {
            const labelMap = {
              yield_efficiency: '🌾 Yield Efficiency',
              water_efficiency: '💧 Water Efficiency',
              input_efficiency: '🧪 Input Efficiency',
              crop_suitability: '🌱 Crop Suitability'
            };

            return (
              <div key={key}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', fontWeight: 600, marginBottom: '0.2rem' }}>
                  <span>{labelMap[key] || key} ({item.weight})</span>
                  <span style={{ color: 'var(--primary-dark)' }}>{item.score}%</span>
                </div>
                <div style={{ width: '100%', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${item.score}%`,
                      height: '100%',
                      backgroundColor: 'var(--primary)',
                      borderRadius: '4px',
                      transition: 'width 0.6s ease'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: '1.25rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
        <Info size={14} style={{ flexShrink: 0 }} />
        <span>{disclaimer}</span>
      </div>
    </div>
  );
}
