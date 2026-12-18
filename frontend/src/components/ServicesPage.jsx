import { useEffect, useState } from 'react';
import { Plus, Trash2, Server } from 'lucide-react';
import { getServices, createService, deleteService } from '../api/services';
import { SERVICE_ENVIRONMENTS, SEVERITIES } from '../constants';
import { SeverityBadge } from './Badge';

export function ServicesPage({ onViewServiceIncidents, onNotify }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [owner, setOwner] = useState('Platform Engineering');
  const [environment, setEnvironment] = useState('Production');
  const [criticality, setCriticality] = useState('High');
  const [submitting, setSubmitting] = useState(false);

  const loadServices = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getServices();
      setServices(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load services');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await createService({ name, description, owner, environment, criticality });
      setName('');
      setDescription('');
      setShowForm(false);
      onNotify?.('Service created');
      loadServices();
    } catch (err) {
      setError(err.message || 'Failed to create service');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, svcName) => {
    if (!window.confirm(`Delete service "${svcName}"?`)) return;
    try {
      await deleteService(id);
      onNotify?.('Service deleted');
      loadServices();
    } catch (err) {
      setError(err.message || 'Failed to delete service');
    }
  };

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Services</h1>
          <p className="section-subtitle">Manage monitored services, ownership, and incident impact</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm((v) => !v)}>
          <Plus size={15} /> {showForm ? 'Cancel' : 'Add Service'}
        </button>
      </div>

      {error && <div className="form-error">{error}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <form onSubmit={handleCreate} className="form">
            <div className="form-row">
              <label className="field">
                <span>Service Name *</span>
                <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Checkout API" required />
              </label>
              <label className="field">
                <span>Owner / Team</span>
                <input type="text" value={owner} onChange={(e) => setOwner(e.target.value)} />
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span>Environment</span>
                <select value={environment} onChange={(e) => setEnvironment(e.target.value)}>
                  {SERVICE_ENVIRONMENTS.map((env) => <option key={env} value={env}>{env}</option>)}
                </select>
              </label>
              <label className="field">
                <span>Criticality</span>
                <select value={criticality} onChange={(e) => setCriticality(e.target.value)}>
                  {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
            </div>
            <label className="field">
              <span>Description</span>
              <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Service responsibility..." />
            </label>
            <div className="modal-actions">
              <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                {submitting ? 'Saving...' : 'Create Service'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="state-box">Loading services...</div>
      ) : services.length === 0 ? (
        <div className="state-box">
          <Server size={28} style={{ marginBottom: 8 }} />
          <p>No services registered yet. Add your first service to link incidents.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Environment</th>
                <th>Criticality</th>
                <th>Owner</th>
                <th>Incidents</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((svc) => (
                <tr key={svc._id}>
                  <td>
                    <div className="row-title">{svc.name}</div>
                    {svc.description && <div className="row-desc">{svc.description}</div>}
                  </td>
                  <td><span className="muted">{svc.environment}</span></td>
                  <td><SeverityBadge severity={svc.criticality} /></td>
                  <td>{svc.owner}</td>
                  <td>
                    <button
                      className="link-btn"
                      onClick={() => onViewServiceIncidents(svc._id)}
                    >
                      {svc.totalIncidents} total ({svc.openIncidents} open)
                    </button>
                  </td>
                  <td>
                    <button
                      className="icon-btn"
                      title="Delete service"
                      onClick={() => handleDelete(svc._id, svc.name)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
