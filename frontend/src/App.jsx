import { useEffect, useState } from 'react';
import {
  Activity,
  LayoutDashboard,
  AlertTriangle,
  Server,
  CheckSquare,
  FileText,
  BarChart3,
  Plus,
  LogOut,
  Menu,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { getMe, logout } from './api/auth';
import { getHealth, getUsers } from './api/dashboard';
import { getServices } from './api/services';
import { AuthPage } from './components/AuthPage';
import { Dashboard } from './components/Dashboard';
import { IncidentList } from './components/IncidentList';
import { IncidentDetail } from './components/IncidentDetail';
import { CreateIncidentModal } from './components/CreateIncidentModal';
import { ServicesPage } from './components/ServicesPage';
import { ActionItemsPage } from './components/ActionItemsPage';
import { PostmortemsPage } from './components/PostmortemsPage';
import { AnalyticsPage } from './components/AnalyticsPage';
import { WalkthroughModal } from './components/WalkthroughModal';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'incidents', label: 'Incidents', icon: AlertTriangle },
  { id: 'services', label: 'Services', icon: Server },
  { id: 'action-items', label: 'Action Items', icon: CheckSquare },
  { id: 'postmortems', label: 'Postmortems', icon: FileText },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedIncidentId, setSelectedIncidentId] = useState(null);
  const [selectedPostmortem, setSelectedPostmortem] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showWalkthrough, setShowWalkthrough] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [users, setUsers] = useState([]);
  const [services, setServices] = useState([]);
  const [apiHealthy, setApiHealthy] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    getHealth()
      .then(() => setApiHealthy(true))
      .catch(() => setApiHealthy(false));

    getMe()
      .then((res) => setUser(res.data))
      .catch(() => setUser(null))
      .finally(() => setAuthChecking(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    getUsers().then((res) => setUsers(res.data || [])).catch(() => setUsers([]));
    getServices().then((res) => setServices(res.data || [])).catch(() => setServices([]));
    const seenKey = `opspulse_walkthrough_seen_${user._id}`;
    if (!localStorage.getItem(seenKey)) {
      setShowWalkthrough(true);
      localStorage.setItem(seenKey, 'true');
    }
  }, [user, refreshTrigger]);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const triggerRefresh = () => setRefreshTrigger((n) => n + 1);

  const handleLogout = async () => {
    await logout().catch(() => {});
    setUser(null);
    setSelectedIncidentId(null);
    setActiveTab('overview');
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSelectedIncidentId(null);
    setSelectedPostmortem(null);
    setMobileMenuOpen(false);
  };

  if (authChecking) {
    return <div className="auth-page"><div className="muted">Loading OpsPulse...</div></div>;
  }

  if (!user) {
    return <AuthPage onAuthenticated={(u) => setUser(u)} />;
  }

  const initials = user.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="sidebar-top">
          <div className="brand" onClick={() => handleTabChange('overview')}>
            <span className="brand-mark"><Activity size={16} /></span>
            <span>OpsPulse</span>
          </div>

          <nav className="sidebar-nav" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  className={`nav-item ${activeTab === item.id && !selectedIncidentId ? 'active' : ''}`}
                  onClick={() => handleTabChange(item.id)}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-info">
              <span className="avatar">{initials}</span>
              <div style={{ minWidth: 0 }}>
                <div className="user-name">{user.name}</div>
                <div className="user-role">{user.role}</div>
              </div>
            </div>
            <button className="icon-btn" onClick={handleLogout} title="Sign out" aria-label="Sign out">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-btn mobile-menu-btn"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              <Menu size={18} />
            </button>
            <span className="health-pill">
              <span className={`health-dot ${apiHealthy === true ? 'ok' : apiHealthy === false ? 'err' : ''}`} />
              {apiHealthy === true ? 'API Live' : apiHealthy === false ? 'Offline' : 'Checking'}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setShowWalkthrough(true)}
              title="Open product walkthrough"
            >
              <HelpCircle size={15} /> Help
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => setShowCreateModal(true)}>
              <Plus size={15} /> New Incident
            </button>
          </div>
        </header>

        <main className="container">
          {selectedIncidentId ? (
            <IncidentDetail
              incidentId={selectedIncidentId}
              users={users}
              onBack={() => setSelectedIncidentId(null)}
              onMutated={triggerRefresh}
              onOpenPostmortem={(pm) => {
                setSelectedIncidentId(null);
                setSelectedPostmortem(pm);
                setActiveTab('postmortems');
              }}
              onNotify={showToast}
            />
          ) : activeTab === 'overview' ? (
            <Dashboard
              onSelectIncident={(id) => { setSelectedIncidentId(id); setActiveTab('incidents'); }}
              onNewIncident={() => setShowCreateModal(true)}
              refreshTrigger={refreshTrigger}
            />
          ) : activeTab === 'incidents' ? (
            <IncidentList
              users={users}
              onSelectIncident={(id) => setSelectedIncidentId(id)}
              refreshTrigger={refreshTrigger}
            />
          ) : activeTab === 'services' ? (
            <ServicesPage
              onViewServiceIncidents={() => handleTabChange('incidents')}
              onNotify={showToast}
            />
          ) : activeTab === 'action-items' ? (
            <ActionItemsPage
              users={users}
              onSelectIncident={(id) => { setSelectedIncidentId(id); setActiveTab('incidents'); }}
              onNotify={showToast}
            />
          ) : activeTab === 'postmortems' ? (
            <PostmortemsPage
              initialPostmortem={selectedPostmortem}
              onClearInitial={() => setSelectedPostmortem(null)}
              onNotify={showToast}
            />
          ) : (
            <AnalyticsPage />
          )}
        </main>
      </div>

      {showCreateModal && (
        <CreateIncidentModal
          users={users}
          services={services}
          onClose={() => setShowCreateModal(false)}
          onCreated={(created) => {
            setShowCreateModal(false);
            triggerRefresh();
            setSelectedIncidentId(created._id);
            setActiveTab('incidents');
            showToast('Incident created');
          }}
        />
      )}

      {showWalkthrough && (
        <WalkthroughModal onClose={() => setShowWalkthrough(false)} />
      )}

      {toast && (
        <div className={`toast ${toast.type}`} role="status">
          {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} className="text-green" />}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
