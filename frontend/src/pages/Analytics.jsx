import React, { useState, useEffect } from 'react';
import { getAnalytics } from '../services/api';
import { LineChart, Line, BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { LineChart as LineChartIcon, DollarSign, CloudRain, FlaskConical, TrendingUp, BarChart2 } from 'lucide-react';

export default function Analytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await getAnalytics();
        setAnalytics(res);
      } catch (err) {
        console.error('Failed to load analytics data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '1.5rem' }}>Loading Historical Agronomic & Economic Analytics...</div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.85rem', marginBottom: '0.25rem' }}>
          📊 Agricultural & Economic Analytics Explorer
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Explore historical relationships between crop yield, environmental factors, fertilizer inputs, market prices, and farmer profit across 2014–2024.
        </p>
      </div>

      {/* Top Row: Economic Metrics Charts */}
      <div className="grid-2">
        {/* Average Profit & Market Price by Crop */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <DollarSign size={20} style={{ color: 'var(--primary)' }} />
            <h3 style={{ fontSize: '1.15rem' }}>Average Farmer Profit by Crop (INR)</h3>
          </div>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.crop_performance || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="crop" stroke="#64748b" />
                <YAxis stroke="#64748b" tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(val) => [`₹${Number(val).toLocaleString()}`, 'Avg Profit']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <Bar dataKey="avg_profit" fill="#059669" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Average Market Price per Ton */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <TrendingUp size={20} style={{ color: 'var(--accent-purple)' }} />
            <h3 style={{ fontSize: '1.15rem' }}>Average Market Price by Crop (INR/ton)</h3>
          </div>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.crop_performance || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="crop" stroke="#64748b" />
                <YAxis stroke="#64748b" tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                <Tooltip
                  formatter={(val) => [`₹${Number(val).toLocaleString()}`, 'Avg Price / Ton']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <Bar dataKey="avg_market_price" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Middle Row: Yield vs Inputs Scatter & Binned Relationships */}
      <div className="grid-2">
        {/* Yield vs Rainfall Scatter */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <CloudRain size={20} style={{ color: '#0284c7' }} />
            <h3 style={{ fontSize: '1.15rem' }}>Yield vs Rainfall Distribution</h3>
          </div>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" dataKey="rainfall" name="Rainfall" unit=" mm" stroke="#64748b" domain={['auto', 'auto']} />
                <YAxis type="number" dataKey="yield" name="Yield" unit=" t/ha" stroke="#64748b" domain={['auto', 'auto']} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  formatter={(value, name) => [value, name === 'rainfall' ? 'Rainfall (mm)' : 'Yield (t/ha)']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <Scatter data={analytics?.scatter_yield_rainfall || []} fill="#0284c7" fillOpacity={0.6} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Yield vs Fertilizer Scatter */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <FlaskConical size={20} style={{ color: 'var(--accent-amber)' }} />
            <h3 style={{ fontSize: '1.15rem' }}>Yield vs Fertilizer Usage</h3>
          </div>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" dataKey="fertilizer" name="Fertilizer" unit=" kg" stroke="#64748b" domain={['auto', 'auto']} />
                <YAxis type="number" dataKey="yield" name="Yield" unit=" t/ha" stroke="#64748b" domain={['auto', 'auto']} />
                <Tooltip
                  cursor={{ strokeDasharray: '3 3' }}
                  formatter={(value, name) => [value, name === 'fertilizer' ? 'Fertilizer (kg/ha)' : 'Yield (t/ha)']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <Scatter data={analytics?.scatter_yield_fertilizer || []} fill="#d97706" fillOpacity={0.6} />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Season Performance */}
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
          <BarChart2 size={20} style={{ color: 'var(--primary)' }} />
          <h3 style={{ fontSize: '1.15rem' }}>Season Comparison (Kharif, Rabi, Zaid)</h3>
        </div>
        <div className="grid-3">
          {analytics?.season_performance?.map((s) => (
            <div key={s.season} style={{ padding: '1.25rem', backgroundColor: '#f8fafc', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--primary-dark)', marginBottom: '0.25rem' }}>
                {s.season} Season
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                Mean Yield: <strong>{s.mean_yield} t/ha</strong>
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                Avg Profit: <strong style={{ color: '#047857' }}>₹{s.avg_profit.toLocaleString()}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
