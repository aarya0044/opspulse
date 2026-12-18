import { useEffect, useState } from 'react';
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
import { SEVERITIES } from '../constants';

export function AnalyticsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardStats()
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.message || 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="state-box">Loading reliability analytics...</div>;
  if (error) return <div className="state-box error">{error}</div>;

  const mttrTrends = (stats.trendsOverTime || []).filter((t) => t.mttrMinutes !== null);
  const severityData = SEVERITIES.map((s) => ({ name: s, count: stats.bySeverity?.[s] ?? 0 }));

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Reliability Analytics</h1>
          <p className="section-subtitle">
            Database-calculated MTTR, incident frequency, and recurring service patterns
          </p>
        </div>
      </div>

      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="kpi-card">
          <div className="kpi-label">Overall MTTR</div>
          <div className="kpi-value">{stats.mttrMinutes !== null ? `${stats.mttrMinutes} min` : '—'}</div>
          <div className="kpi-sub">Total resolution duration / resolved incidents</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Resolved Incidents</div>
          <div className="kpi-value text-green">{stats.resolved}</div>
          <div className="kpi-sub">Out of {stats.total} total</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Recurring Services</div>
          <div className="kpi-value">{stats.recurringServices?.length || 0}</div>
          <div className="kpi-sub">Services with ≥2 incidents</div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="card">
          <div className="card-header">
            <h2>MTTR Trend Over Time (minutes)</h2>
          </div>
          {mttrTrends.length === 0 ? (
            <p className="muted">No resolved incidents with duration data yet.</p>
          ) : (
            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer>
                <LineChart data={mttrTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="mttrMinutes" stroke="#0d9488" strokeWidth={2} name="MTTR (min)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Incident Frequency Over Time</h2>
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={stats.trendsOverTime || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="incidents" fill="#2563eb" radius={[4, 4, 0, 0]} name="Incidents" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Most Frequently Affected Services</h2>
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={stats.byService || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 11, fill: '#334155' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h2>Severity Distribution</h2>
          </div>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#334155' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
