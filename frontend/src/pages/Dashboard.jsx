import React, { useEffect, useState } from 'react';
import { getMetadata, getMetrics, getAnalytics } from '../services/api';
import StatCard from '../components/StatCard';
import { Database, MapPin, Sprout, Award, TrendingUp, BarChart3, ShieldCheck } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, Legend } from 'recharts';

export default function Dashboard({ setActiveTab }) {
  const [metadata, setMetadata] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [metaRes, metRes, anaRes] = await Promise.all([
          getMetadata(),
          getMetrics(),
          getAnalytics()
        ]);
        setMetadata(metaRes);
        setMetrics(metRes);
        setAnalytics(anaRes);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
        <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>🌾 Loading SmartCrop AI Dashboard...</div>
      </div>
    );
  }

  const bestModelName = metrics?.best_model || 'Random Forest';
  const bestModelStats = metrics?.metrics?.[bestModelName] || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* Hero Header Banner */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)',
          color: '#ffffff',
          padding: '2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 12px 30px rgba(6, 78, 59, 0.25)'
        }}
      >
        <div>
          <h1 style={{ color: '#ffffff', fontSize: '2rem', marginBottom: '0.5rem' }}>
            🌾 SmartCrop AI Dashboard
          </h1>
          <p style={{ color: '#a7f3d0', fontSize: '1rem', maxWidth: '700px' }}>
            AI-Powered Crop Yield Prediction & Sustainable Farming Intelligence backed by historical crop, weather, input, and economic dataset.
          </p>
        </div>
        <button
          className="btn-primary"
          style={{ backgroundColor: '#ffffff', color: '#047857', fontSize: '0.95rem' }}
          onClick={() => setActiveTab('predict')}
        >
          <Sprout size={18} /> Start Yield Prediction
        </button>
      </div>

      {/* Dataset & Model Metric KPI Cards */}
      <div className="grid-4">
        <StatCard
          title="Dataset Records"
          value={metadata?.summary?.total_records?.toLocaleString() || '7,920'}
          unit="rows"
          icon={Database}
          color="blue"
          subtext="2014 – 2024 Historical Data"
        />
        <StatCard
          title="Coverage"
          value={`${metadata?.summary?.total_states || 8} States`}
          unit={`/ ${metadata?.summary?.total_districts || 40} Districts`}
          icon={MapPin}
          color="purple"
          subtext="Major Indian Agro-climatic Zones"
        />
        <StatCard
          title="Crops Tracked"
          value={metadata?.summary?.total_crops || 8}
          unit="varieties"
          icon={Sprout}
          color="emerald"
          subtext="Rice, Wheat, Maize, Cotton, etc."
        />
        <StatCard
          title="Best Model Score"
          value={`R² = ${bestModelStats?.R2 ?? '0.00'}`}
          unit={`(MAE: ${bestModelStats?.MAE ?? '1.85'})`}
          icon={Award}
          color="amber"
          subtext={`Selected: ${bestModelName}`}
        />
      </div>

      {/* Charts Section */}
      <div className="grid-2">
        {/* Historical Yield Trend over Years */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <TrendingUp size={20} style={{ color: 'var(--primary)' }} />
            <h3 style={{ fontSize: '1.15rem' }}>Historical National Yield Trend (2014–2024)</h3>
          </div>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={analytics?.yearly_trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="year" stroke="#64748b" />
                <YAxis stroke="#64748b" unit=" t/ha" domain={['auto', 'auto']} />
                <Tooltip
                  formatter={(val) => [`${val} t/ha`, 'Mean Yield']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <Line
                  type="monotone"
                  dataKey="mean_yield"
                  stroke="#059669"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#059669' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Average Yield & Production by Crop */}
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.25rem' }}>
            <BarChart3 size={20} style={{ color: 'var(--accent-amber)' }} />
            <h3 style={{ fontSize: '1.15rem' }}>Average Yield Performance by Crop</h3>
          </div>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.crop_performance || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="crop" stroke="#64748b" />
                <YAxis stroke="#64748b" unit=" t/ha" />
                <Tooltip
                  formatter={(val) => [`${val} t/ha`, 'Mean Yield']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
                <Bar dataKey="mean_yield" fill="#d97706" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* State Comparisons Table & Model Specs */}
      <div className="grid-2">
        <div className="card">
          <h3 style={{ fontSize: '1.15rem', marginBottom: '1rem' }}>State-wise Average Yield & Profit</h3>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>State</th>
                  <th>Mean Yield (t/ha)</th>
                  <th>Avg Rainfall (mm)</th>
                  <th>Avg Profit (INR)</th>
                </tr>
              </thead>
              <tbody>
                {analytics?.state_comparison?.map((row, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: 600 }}>{row.state}</td>
                    <td>{row.mean_yield}</td>
                    <td>{row.avg_rainfall}</td>
                    <td>₹{row.avg_profit.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
              <ShieldCheck size={22} style={{ color: 'var(--primary)' }} />
              <h3 style={{ fontSize: '1.15rem' }}>ML Model Evaluation Summary</h3>
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
              The application automatically evaluates Baseline (Linear Regression) against Random Forest Regressor and Gradient Boosting Regressor using actual test validation data.
            </p>

            <table className="data-table">
              <thead>
                <tr>
                  <th>Model</th>
                  <th>MAE</th>
                  <th>RMSE</th>
                  <th>R² Score</th>
                </tr>
              </thead>
              <tbody>
                {metrics?.metrics && Object.entries(metrics.metrics).map(([mName, mVals]) => {
                  const isBest = mName === metrics.best_model;
                  return (
                    <tr key={mName} style={isBest ? { backgroundColor: '#f0fdf4', fontWeight: 600 } : {}}>
                      <td>
                        {mName} {isBest && <span className="badge badge-success" style={{ marginLeft: '4px' }}>BEST</span>}
                      </td>
                      <td>{mVals.MAE}</td>
                      <td>{mVals.RMSE}</td>
                      <td>{mVals.R2}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Split: {metrics?.split_type || 'time_aware'}
            </span>
            <button className="btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }} onClick={() => setActiveTab('models')}>
              View Full Model Insights
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
