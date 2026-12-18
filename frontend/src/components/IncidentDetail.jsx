import { useEffect, useState } from 'react';
import { ArrowLeft, Trash2, Send, Clock, MessageSquare, FileText } from 'lucide-react';
import {
  getIncidentById,
  updateIncident,
  deleteIncident,
  getComments,
  createComment,
} from '../api/incidents';
import { generatePostmortem } from '../api/postmortems';
import { SEVERITIES, STATUSES } from '../constants';
import { SeverityBadge, StatusBadge } from './Badge';

export function IncidentDetail({ incidentId, users, onBack, onMutated, onOpenPostmortem, onNotify }) {
  const [incident, setIncident] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Editable fields
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [severity, setSeverity] = useState('Medium');
  const [status, setStatus] = useState('Open');
  const [assignee, setAssignee] = useState('');
  const [saving, setSaving] = useState(false);

  // Comment form
  const [commentAuthor, setCommentAuthor] = useState('');
  const [commentText, setCommentText] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [incRes, comRes] = await Promise.all([
        getIncidentById(incidentId),
        getComments(incidentId),
      ]);
      const inc = incRes.data;
      setIncident(inc);
      setTitle(inc.title);
      setDescription(inc.description);
      setSeverity(inc.severity);
      setStatus(inc.status);
      setAssignee(inc.assignee?._id || '');
      setComments(comRes.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load incident');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [incidentId]);

  useEffect(() => {
    if (!commentAuthor && users.length > 0) {
      setCommentAuthor(users[0]._id);
    }
  }, [users, commentAuthor]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const res = await updateIncident(incidentId, {
        title: title.trim(),
        description: description.trim(),
        severity,
        status,
        assignee: assignee || null,
      });
      setIncident((prev) => ({ ...res.data, commentCount: prev?.commentCount ?? comments.length }));
      setEditing(false);
      onMutated();
      onNotify?.('Incident updated');
    } catch (err) {
      setError(err.message || 'Failed to update incident');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickUpdate = async (patch) => {
    setError('');
    try {
      const res = await updateIncident(incidentId, patch);
      setIncident((prev) => ({ ...res.data, commentCount: prev?.commentCount ?? comments.length }));
      setSeverity(res.data.severity);
      setStatus(res.data.status);
      setAssignee(res.data.assignee?._id || '');
      onMutated();
      onNotify?.('Incident updated');
    } catch (err) {
      setError(err.message || 'Failed to update incident');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this incident and all its comments?')) return;
    try {
      await deleteIncident(incidentId);
      onMutated();
      onNotify?.('Incident deleted');
      onBack();
    } catch (err) {
      setError(err.message || 'Failed to delete incident');
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentAuthor || !commentText.trim()) return;
    setPostingComment(true);
    setError('');
    try {
      const res = await createComment(incidentId, {
        author: commentAuthor,
        text: commentText.trim(),
      });
      setComments((prev) => [...prev, res.data]);
      setCommentText('');
      // Refresh incident to get updated activity log
      const incRes = await getIncidentById(incidentId);
      setIncident(incRes.data);
      onMutated();
      onNotify?.('Comment posted');
    } catch (err) {
      setError(err.message || 'Failed to post comment');
    } finally {
      setPostingComment(false);
    }
  };

  if (loading) return <div className="state-box">Loading incident details...</div>;
  if (!incident) {
    return (
      <div className="state-box error">
        <p>{error || 'Incident not found'}</p>
        <button className="btn btn-secondary" onClick={onBack}>Back</button>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <div className="detail-topbar">
        <button className="btn btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={14} /> Back to Incidents
        </button>
        <div className="detail-actions">
          {incident.status === 'Resolved' && (
            <button
              className="btn btn-primary btn-sm"
              onClick={async () => {
                try {
                  const res = await generatePostmortem(incident._id);
                  onNotify?.('Postmortem draft ready');
                  onOpenPostmortem?.(res.data);
                } catch (err) {
                  setError(err.message || 'Failed to generate postmortem');
                }
              }}
            >
              <FileText size={14} /> Generate Postmortem
            </button>
          )}
          <button className="btn btn-secondary btn-sm" onClick={() => setEditing((v) => !v)}>
            {editing ? 'Cancel Edit' : 'Edit Details'}
          </button>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>
            <Trash2 size={14} /> Delete
          </button>
        </div>
      </div>

      {error && <div className="form-error">{error}</div>}

      <div className="detail-grid">
        <div className="detail-main">
          <div className="card">
            {editing ? (
              <form onSubmit={handleSave} className="form">
                <label className="field">
                  <span>Title</span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    minLength={3}
                    maxLength={120}
                    required
                  />
                </label>
                <label className="field">
                  <span>Description</span>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={5}
                    maxLength={2000}
                    required
                  />
                </label>
                <div className="form-row">
                  <label className="field">
                    <span>Severity</span>
                    <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
                      {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                  <label className="field">
                    <span>Status</span>
                    <select value={status} onChange={(e) => setStatus(e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                </div>
                <label className="field">
                  <span>Assignee</span>
                  <select value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                    <option value="">Unassigned</option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                    ))}
                  </select>
                </label>
                <div className="modal-actions">
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className="detail-badges">
                  <SeverityBadge severity={incident.severity} />
                  <StatusBadge status={incident.status} />
                </div>
                <h1 className="detail-title">{incident.title}</h1>
                <p className="detail-desc">{incident.description}</p>
                <div className="detail-meta">
                  <span>Created: {new Date(incident.createdAt).toLocaleString()}</span>
                  {incident.resolvedAt && (
                    <span>Resolved: {new Date(incident.resolvedAt).toLocaleString()}</span>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="card">
            <h2><MessageSquare size={16} /> Comments ({comments.length})</h2>
            <div className="comments-list">
              {comments.length === 0 ? (
                <p className="muted">No comments yet.</p>
              ) : (
                comments.map((c) => (
                  <div key={c._id} className="comment-item">
                    <div className="comment-header">
                      <strong>{c.author?.name || 'Unknown'}</strong>
                      <span className="muted">{c.author?.role}</span>
                      <span className="muted">{new Date(c.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="comment-text">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAddComment} className="comment-form">
              <div className="form-row">
                <select
                  value={commentAuthor}
                  onChange={(e) => setCommentAuthor(e.target.value)}
                  required
                >
                  <option value="" disabled>Select author...</option>
                  {users.map((u) => (
                    <option key={u._id} value={u._id}>{u.name} ({u.role})</option>
                  ))}
                </select>
              </div>
              <div className="comment-input-row">
                <input
                  type="text"
                  placeholder="Add an update or investigation note..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  maxLength={1000}
                  required
                />
                <button type="submit" className="btn btn-primary" disabled={postingComment || !commentAuthor}>
                  <Send size={14} />
                  {postingComment ? 'Posting...' : 'Post'}
                </button>
              </div>
            </form>
          </div>
        </div>

        <aside className="detail-sidebar">
          <div className="card">
            <h2>Quick Controls</h2>
            <label className="field">
              <span>Status</span>
              <select
                value={incident.status}
                onChange={(e) => handleQuickUpdate({ status: e.target.value })}
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Severity</span>
              <select
                value={incident.severity}
                onChange={(e) => handleQuickUpdate({ severity: e.target.value })}
              >
                {SEVERITIES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="field">
              <span>Assignee</span>
              <select
                value={incident.assignee?._id || ''}
                onChange={(e) => handleQuickUpdate({ assignee: e.target.value || null })}
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u._id} value={u._id}>{u.name}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="card">
            <h2><Clock size={16} /> Activity Timeline</h2>
            <ul className="timeline">
              {(incident.activity || []).slice().reverse().map((act, idx) => (
                <li key={idx} className="timeline-item">
                  <div className="timeline-msg">{act.message}</div>
                  <div className="timeline-time">{new Date(act.createdAt).toLocaleString()}</div>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
