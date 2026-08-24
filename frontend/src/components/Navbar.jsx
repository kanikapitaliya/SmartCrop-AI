import React from 'react';
import { LayoutDashboard, Sprout, Droplets, LineChart, Cpu } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'predict', label: 'Yield Prediction', icon: Sprout },
    { id: 'optimization', label: 'Resource Optimization', icon: Droplets },
    { id: 'analytics', label: 'Analytics', icon: LineChart },
    { id: 'models', label: 'Model Insights', icon: Cpu },
  ];

  return (
    <header className="navbar">
      <div className="nav-container">
        <div className="nav-brand">
          <span style={{ fontSize: '1.75rem' }}>🌾</span>
          <div>
            <div>SmartCrop AI</div>
            <div style={{ fontSize: '0.7rem', fontWeight: 500, color: 'var(--text-muted)', marginTop: '-4px' }}>
              Sustainable Farming Intelligence
            </div>
          </div>
        </div>

        <nav className="nav-links">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                className={`nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(item.id)}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
