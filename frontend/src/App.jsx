import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import YieldPrediction from './pages/YieldPrediction';
import SmartOptimization from './pages/SmartOptimization';
import Analytics from './pages/Analytics';
import ModelInsights from './pages/ModelInsights';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sharedPredictionData, setSharedPredictionData] = useState(null);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard setActiveTab={setActiveTab} />;
      case 'predict':
        return (
          <YieldPrediction
            setActiveTab={setActiveTab}
            setSharedPredictionData={setSharedPredictionData}
          />
        );
      case 'optimization':
        return (
          <SmartOptimization
            sharedPredictionData={sharedPredictionData}
            setActiveTab={setActiveTab}
          />
        );
      case 'analytics':
        return <Analytics />;
      case 'models':
        return <ModelInsights />;
      default:
        return <Dashboard setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="app-container">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="main-content">
        {renderContent()}
      </main>
      <footer className="footer">
        <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '0 1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <strong>🌾 SmartCrop AI</strong> — Crop Yield Prediction & Sustainable Farming Intelligence
          </div>
          <div>
            An ML-powered agricultural decision-support prototype using historical crop, environmental, resource-use and economic data.
          </div>
        </div>
      </footer>
    </div>
  );
}
