import { useEffect, useState } from 'react';
import { Search, ChevronLeft, ChevronRight, ArrowUpDown } from 'lucide-react';
import { getIncidents } from '../api/incidents';
import { SEVERITIES, STATUSES } from '../constants';
import { SeverityBadge, StatusBadge } from './Badge';

export function IncidentList({ users, onSelectIncident, refreshTrigger }) {
  const [incidents, setIncidents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('');
  const [status, setStatus] = useState('');
  const [assignee, setAssignee] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getIncidents({
          search: search.trim(),
          severity,
          status,
          assignee,
          sortBy,
          order,
          page,
          limit: 10,
        });
        if (!active) return;
        setIncidents(res.data || []);
        setPagination(res.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
      } catch (err) {
        if (!active) return;
        setError(err.message || 'Failed to load incidents');
      } finally {
        if (active) setLoading(false);
      }
    }, 200);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, severity, status, assignee, sortBy, order, page, refreshTrigger]);

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  const toggleOrder = () => setOrder((prev) => (prev === 'desc' ? 'asc' : 'desc'));

  return (
    <div className="incidents-page">
      <div className="section-header">
        <h1>Incidents ({pagination.total})</h1>
      </div>

      <div className="filters-bar">
        <div className="search-box">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search title or description..."
            value={search}
            onChange={handleFilterChange(setSearch)}
          />
        </div>

        <select value={severity} onChange={handleFilterChange(setSeverity)}>
          <option value="">All Severities</option>
          {SEVERITIES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select value={status} onChange={handleFilterChange(setStatus)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <select value={assignee} onChange={handleFilterChange(setAssignee)}>
          <option value="">All Assignees</option>
          <option value="unassigned">Unassigned</option>
          {users.map((u) => (
            <option key={u._id} value={u._id}>{u.name}</option>
          ))}
        </select>

        <select value={sortBy} onChange={handleFilterChange(setSortBy)}>
          <option value="createdAt">Sort: Created</option>
          <option value="updatedAt">Sort: Updated</option>
          <option value="severity">Sort: Severity</option>
          <option value="status">Sort: Status</option>
          <option value="title">Sort: Title</option>
        </select>

        <button className="btn btn-secondary btn-sm" onClick={toggleOrder} title="Toggle sort order">
          <ArrowUpDown size={14} />
          {order.toUpperCase()}
        </button>
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Severity</th>
              <th>Status</th>
              <th>Assignee</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="table-empty">Loading incidents...</td>
              </tr>
            ) : incidents.length === 0 ? (
              <tr>
                <td colSpan={5} className="table-empty">No incidents match your filters.</td>
              </tr>
            ) : (
              incidents.map((inc) => (
                <tr key={inc._id} className="table-row" onClick={() => onSelectIncident(inc._id)}>
                  <td>
                    <div className="row-title">{inc.title}</div>
                    <div className="row-desc">{inc.description}</div>
                  </td>
                  <td><SeverityBadge severity={inc.severity} /></td>
                  <td><StatusBadge status={inc.status} /></td>
                  <td>{inc.assignee ? inc.assignee.name : <span className="muted">Unassigned</span>}</td>
                  <td className="muted">{new Date(inc.createdAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination">
        <span className="muted">
          Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
        </span>
        <div className="pagination-btns">
          <button
            className="btn btn-secondary btn-sm"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            <ChevronLeft size={14} /> Prev
          </button>
          <button
            className="btn btn-secondary btn-sm"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
