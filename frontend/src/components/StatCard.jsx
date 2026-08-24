import React from 'react';

export default function StatCard({ title, value, unit, icon: Icon, color = 'emerald', subtext }) {
  const colorMap = {
    emerald: { bg: '#d1fae5', text: '#047857', border: '#a7f3d0' },
    amber: { bg: '#fef3c7', text: '#b45309', border: '#fde68a' },
    blue: { bg: '#dbeafe', text: '#1d4ed8', border: '#bfdbfe' },
    purple: { bg: '#f3e8ff', text: '#6b21a8', border: '#e9d5ff' },
  };

  const current = colorMap[color] || colorMap.emerald;

  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
      {Icon && (
        <div
          style={{
            width: '3.25rem',
            height: '3.25rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: current.bg,
            color: current.text,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}
        >
          <Icon size={26} />
        </div>
      )}
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.25rem' }}>
          {title}
        </div>
        <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-main)', fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>
          {value} {unit && <span style={{ fontSize: '1rem', fontWeight: 500, color: 'var(--text-muted)' }}>{unit}</span>}
        </div>
        {subtext && (
          <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '0.25rem' }}>
            {subtext}
          </div>
        )}
      </div>
    </div>
  );
}
