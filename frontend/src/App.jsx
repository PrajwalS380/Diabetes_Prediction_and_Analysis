import React, { useState } from 'react';
import { Activity, Thermometer, BarChart, Zap, ChevronRight } from 'lucide-react';
import Dashboard from './components/Dashboard';
import Trends from './components/Trends';
import Prediction from './components/Prediction';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <div className="app-container">
      {/* Animated Northern Lights Background */}
      <div className="background-canvas">
        <div className="aurora"></div>
        <div className="aurora aurora-2"></div>
      </div>

      <nav className="sidebar">
        <div className="glass-panel" style={{ height: '100%', padding: '2rem', display: 'flex', flexDirection: 'column' }}>

          <div className="header" style={{ paddingBottom: '2rem', borderBottom: '1px solid var(--glass-border)', marginBottom: '2rem' }}>
            <h1 className="text-gradient" style={{ fontSize: '2rem', margin: 0 }}>MediSpark</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', opacity: 0.6, marginTop: '4px' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--success)', boxShadow: '0 0 10px var(--success-glow)' }}></div>
              <span style={{ fontSize: '0.75rem', letterSpacing: '1.5px', textTransform: 'uppercase' }}>System Online</span>
            </div>
          </div>

          <div className="nav-links" style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <NavButton
              icon={<Activity size={20} />}
              label="Dashboard"
              active={activeTab === 'dashboard'}
              onClick={() => setActiveTab('dashboard')}
            />
            <NavButton
              icon={<BarChart size={20} />}
              label="Analytics"
              active={activeTab === 'trends'}
              onClick={() => setActiveTab('trends')}
            />
            <NavButton
              icon={<Zap size={20} />}
              label="AI Prediction"
              active={activeTab === 'prediction'}
              onClick={() => setActiveTab('prediction')}
            />
          </div>

          <div style={{ marginTop: 'auto', padding: '1.5rem', borderRadius: '16px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--glass-border)' }}>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Running on Spark Cluster</p>
            <div style={{ fontSize: '0.7rem', color: 'var(--accent-primary)', marginTop: '4px' }}>v2.4.0-stable</div>
          </div>

        </div>
      </nav>

      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'trends' && <Trends />}
        {activeTab === 'prediction' && <Prediction />}
      </main>
    </div>
  );
}

const NavButton = ({ icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
      padding: '14px 18px',
      background: active ? 'linear-gradient(90deg, rgba(59, 130, 246, 0.15), rgba(139, 92, 246, 0.05))' : 'transparent',
      border: active ? '1px solid rgba(59, 130, 246, 0.2)' : '1px solid transparent',
      borderLeft: active ? '4px solid var(--accent-primary)' : '1px solid transparent',
      borderRadius: '12px',
      color: active ? '#fff' : 'var(--text-secondary)',
      fontSize: '0.95rem',
      fontWeight: active ? '600' : '500',
      cursor: 'pointer',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      outline: 'none'
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <span style={{ color: active ? 'var(--accent-primary)' : 'inherit', filter: active ? 'drop-shadow(0 0 8px var(--accent-glow))' : 'none' }}>{icon}</span>
      {label}
    </div>
    {active && <ChevronRight size={16} color="var(--accent-primary)" />}
  </button>
);

export default App;
