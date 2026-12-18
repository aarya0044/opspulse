import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Flame,
  Layers,
  Clock,
  RefreshCw,
  Plus,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { getDashboardStats } from '../api/dashboard';
import { SEVERITIES, STATUSES } from '../constants';
import { SeverityBadge, StatusBadge } from './Badge';

export function Dashboard({ onSelectIncident, onNewIncident, refreshTrigger }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDashboardStats();
      setStats(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, [refreshTrigger]);

  if (loading && !stats) {
    return <div className="state-box">Loading operations overview...</div>;
  }

  if (error && !stats) {
    return (
      <div className="state-box error">
        <p>{error}</p>
        <button className="btn btn-secondary" onClick={loadStats}>Retry</button>
      </div>
    );
  }

  if (stats && stats.total === 0) {
    return (
      <div className="state-box">
        <h2>Welcome to OpsPulse</h2>
        <p className="muted" style={{ maxWidth: 460, margin: '0.5rem auto 1.25rem' }}>
          No incidents have been recorded yet. Create your first incident to start tracking response times, postmortems, and reliability metrics.
        </p>
        <button className="btn btn-primary" onClick={onNewIncident}>
          <Plus size={16} /> Create First Incident
        </button>
      </div>
    );
  }

  const severityData = SEVERITIES.map((s) => ({ name: s, count: stats.bySeverity?.[s] ?? 0 }));
  const statusData = STATUSES.map((s) => ({ name: s, count: stats.byStatus?.[s] ?? 0 }));
  const mttrLabel = stats.mttrMinutes !== null ? `${stats.mttrMinutes}m` : '—';

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Operations Overview</h1>
          <p className="section-subtitle">Real-time incident telemetry and reliability posture</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={loadStats} disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spin' : ''} />
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Incidents</span>
            <span className="kpi-icon"><Layers size={15} /></span>
          </div>
          <div className="kpi-value">{stats.total}</div>
          <div className="kpi-sub">All recorded incidents</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Open</span>
            <span className="kpi-icon blue"><AlertCircle size={15} /></span>
          </div>
          <div className="kpi-value text-blue">{stats.open}</div>
          <div className="kpi-sub">Awaiting triage</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Active Critical</span>
            <span className="kpi-icon red"><Flame size={15} /></span>
          </div>
          <div className="kpi-value text-red">{stats.critical}</div>
          <div className="kpi-sub">Unresolved P1s</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Resolved</span>
            <span className="kpi-icon green"><CheckCircle2 size={15} /></span>
          </div>
          <div className="kpi-value text-green">{stats.resolved}</div>
          <div className="kpi-sub">
            {stats.total > 0 ? `${Math.round((stats.resolved / stats.total) * 100)}%` : '0%'} resolution rate
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Mean Time to Resolve</span>
            <span className="kpi-icon teal"><Clock size={15} /></span>
          </div>
          <div className="kpi-value">{mttrLabel}</div>
          <div className="kpi-sub">Based on resolved incidents</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h2>Incident Trends Over Time</h2>
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <LineChart data={stats.trendsOverTime || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Line type="monotone" dataKey="incidents" stroke="#2563eb" strokeWidth={2} name="Created" />
                <Line type="monotone" dataKey="resolved" stroke="#16a34a" strokeWidth={2} name="Resolved" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Reliability Overview</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
              <span className="muted">Average Resolution Time (MTTR)</span>
              <strong>{mttrLabel}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
              <span className="muted">Pending Action Items</span>
              <strong>{stats.pendingActionItems ?? 0}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
              <span className="muted">Overdue Action Items</span>
              <strong className={stats.overdueActionItems > 0 ? 'text-red' : ''}>
                {stats.overdueActionItems > 0 && <AlertTriangle size={13} style={{ marginRight: 4, verticalAlign: 'middle' }} />}
                {stats.overdueActionItems ?? 0}
              </strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0' }}>
              <span className="muted">Recurring Services (≥2 incidents)</span>
              <strong>{stats.recurringServices?.length || 0}</strong>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>By Severity</h2>
          </div>
          <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={severityData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="name" width={70} tick={{ fontSize: 12, fill: '#334155' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>By Status</h2>
          </div>
          <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Incidents by Affected Service</h2>
          </div>
          <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={stats.byService || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="name" width={115} tick={{ fontSize: 11, fill: '#334155' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Team Workload</h2>
          </div>
          <div style={{ width: '100%', height: 200 }}>
            <ResponsiveContainer>
              <BarChart data={stats.byAssignee || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#334155' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#475569" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <div className="card-header">
          <h2>Recent Incidents</h2>
        </div>
        <div className="table-wrap" style={{ border: 'none' }}>
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Service</th>
                <th>Severity</th>
                <th>Status</th>
                <th>Assignee</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {(stats.recentIncidents || []).map((inc) => (
                <tr key={inc._id} className="table-row" onClick={() => onSelectIncident(inc._id)}>
                  <td className="row-title">{inc.title}</td>
                  <td className="muted">{inc.service?.name || '—'}</td>
                  <td><SeverityBadge severity={inc.severity} /></td>
                  <td><StatusBadge status={inc.status} /></td>
                  <td>{inc.assignee?.name || <span className="muted">Unassigned</span>}</td>
                  <td className="muted">{new Date(inc.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
