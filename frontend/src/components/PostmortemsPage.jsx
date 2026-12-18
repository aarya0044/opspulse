import { useEffect, useState } from 'react';
import { FileText, Save, ArrowLeft } from 'lucide-react';
import { getPostmortems, updatePostmortem } from '../api/postmortems';
import { SeverityBadge } from './Badge';

export function PostmortemsPage({ initialPostmortem, onClearInitial, onNotify }) {
  const [postmortems, setPostmortems] = useState([]);
  const [selected, setSelected] = useState(initialPostmortem || null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadPostmortems = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getPostmortems();
      setPostmortems(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load postmortems');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPostmortems();
  }, []);

  useEffect(() => {
    if (initialPostmortem) setSelected(initialPostmortem);
  }, [initialPostmortem]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setError('');
    try {
      const res = await updatePostmortem(selected._id, {
        summary: selected.summary,
        impactDescription: selected.impactDescription,
        detectionMethod: selected.detectionMethod,
        rootCause: selected.rootCause,
        resolutionSteps: selected.resolutionSteps,
        wentWell: selected.wentWell,
        toImprove: selected.toImprove,
        preventiveActions: selected.preventiveActions,
        status: selected.status,
      });
      setSelected(res.data);
      onNotify?.('Postmortem saved');
      loadPostmortems();
    } catch (err) {
      setError(err.message || 'Failed to save postmortem');
    } finally {
      setSaving(false);
    }
  };

  if (selected) {
    return (
      <div>
        <div className="detail-topbar">
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setSelected(null);
              onClearInitial?.();
            }}
          >
            <ArrowLeft size={14} /> All Postmortems
          </button>
          <span className="badge" style={{ background: selected.status === 'Published' ? '#f0fdf4' : '#f8fafc', color: selected.status === 'Published' ? '#15803d' : '#475569', borderColor: '#cbd5e1' }}>
            {selected.status}
          </span>
        </div>

        {error && <div className="form-error">{error}</div>}

        <div className="card">
          <div className="card-header">
            <h2><FileText size={16} /> Post-Incident Review: {selected.incident?.title || 'Incident'}</h2>
            <SeverityBadge severity={selected.severity} />
          </div>

          <form onSubmit={handleSave} className="form">
            <div className="form-row">
              <label className="field">
                <span>Detection Method</span>
                <input
                  type="text"
                  value={selected.detectionMethod || ''}
                  onChange={(e) => setSelected({ ...selected, detectionMethod: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Review Status</span>
                <select
                  value={selected.status}
                  onChange={(e) => setSelected({ ...selected, status: e.target.value })}
                >
                  <option value="Draft">Draft</option>
                  <option value="Published">Published</option>
                </select>
              </label>
            </div>

            <label className="field">
              <span>Incident Summary</span>
              <textarea rows={2} value={selected.summary || ''} onChange={(e) => setSelected({ ...selected, summary: e.target.value })} required />
            </label>

            <label className="field">
              <span>Impact Description</span>
              <textarea rows={2} value={selected.impactDescription || ''} onChange={(e) => setSelected({ ...selected, impactDescription: e.target.value })} />
            </label>

            <label className="field">
              <span>Contributing Factors / Root Cause</span>
              <textarea rows={3} value={selected.rootCause || ''} onChange={(e) => setSelected({ ...selected, rootCause: e.target.value })} />
            </label>

            <label className="field">
              <span>Resolution & Mitigation Steps</span>
              <textarea rows={3} value={selected.resolutionSteps || ''} onChange={(e) => setSelected({ ...selected, resolutionSteps: e.target.value })} />
            </label>

            <div className="form-row">
              <label className="field">
                <span>What Went Well</span>
                <textarea rows={3} value={selected.wentWell || ''} onChange={(e) => setSelected({ ...selected, wentWell: e.target.value })} />
              </label>
              <label className="field">
                <span>What Could Be Improved</span>
                <textarea rows={3} value={selected.toImprove || ''} onChange={(e) => setSelected({ ...selected, toImprove: e.target.value })} />
              </label>
            </div>

            <label className="field">
              <span>Preventive Actions</span>
              <textarea rows={2} value={selected.preventiveActions || ''} onChange={(e) => setSelected({ ...selected, preventiveActions: e.target.value })} />
            </label>

            {selected.timeline?.length > 0 && (
              <div>
                <h3 style={{ fontSize: '0.88rem', marginBottom: '0.5rem' }}>Auto-Captured Incident Timeline</h3>
                <ul className="timeline">
                  {selected.timeline.map((t, i) => (
                    <li key={i} className="timeline-item">
                      <div className="timeline-msg">{t.event}</div>
                      <div className="timeline-time">{new Date(t.time).toLocaleString()}</div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="modal-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={15} /> {saving ? 'Saving...' : 'Save Postmortem'}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Incident Intelligence & Postmortems</h1>
          <p className="section-subtitle">Structured post-incident reviews generated from resolved incidents</p>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      {loading ? (
        <div className="state-box">Loading postmortems...</div>
      ) : postmortems.length === 0 ? (
        <div className="state-box">
          <FileText size={28} style={{ marginBottom: 8 }} />
          <p>No postmortems yet. Resolve an incident and click &ldquo;Generate Postmortem&rdquo; from its detail page.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Incident</th>
                <th>Severity</th>
                <th>Service</th>
                <th>Status</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {postmortems.map((pm) => (
                <tr key={pm._id} className="table-row" onClick={() => setSelected(pm)}>
                  <td>
                    <div className="row-title">{pm.incident?.title || 'Incident'}</div>
                    <div className="row-desc">{pm.summary}</div>
                  </td>
                  <td><SeverityBadge severity={pm.severity} /></td>
                  <td className="muted">{pm.service?.name || '—'}</td>
                  <td>{pm.status}</td>
                  <td className="muted">{new Date(pm.updatedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
