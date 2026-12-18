import { Activity, LayoutDashboard, AlertTriangle, Plus } from 'lucide-react';

export function Navbar({ activeTab, onTabChange, onNewIncident, apiHealthy }) {
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand" onClick={() => onTabChange('dashboard')}>
          <span className="brand-mark">
            <Activity size={17} />
          </span>
          <span>OpsPulse</span>
          <span
            className="health-pill"
            title={
              apiHealthy === true
                ? 'Backend API Connected'
                : apiHealthy === false
                ? 'Backend API Disconnected'
                : 'Checking API...'
            }
          >
            <span
              className={`health-dot ${apiHealthy === true ? 'ok' : apiHealthy === false ? 'err' : ''}`}
            />
            {apiHealthy === true ? 'API Live' : apiHealthy === false ? 'Offline' : 'Checking'}
          </span>
        </div>

        <nav className="navbar-nav" aria-label="Primary navigation">
          <button
            className={`nav-btn ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => onTabChange('dashboard')}
          >
            <LayoutDashboard size={15} />
            Dashboard
          </button>
          <button
            className={`nav-btn ${activeTab === 'incidents' ? 'active' : ''}`}
            onClick={() => onTabChange('incidents')}
          >
            <AlertTriangle size={15} />
            Incidents
          </button>
        </nav>

        <button className="btn btn-primary btn-sm" onClick={onNewIncident}>
          <Plus size={15} />
          New Incident
        </button>
      </div>
    </header>
  );
}
