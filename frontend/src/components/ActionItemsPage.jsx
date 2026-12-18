import { useEffect, useState } from 'react';
import { Plus, Trash2, CheckSquare } from 'lucide-react';
import { getActionItems, createActionItem, updateActionItem, deleteActionItem } from '../api/actionItems';
import { ACTION_ITEM_PRIORITIES, ACTION_ITEM_STATUSES, PRIORITY_COLORS } from '../constants';

export function ActionItemsPage({ users, onSelectIncident, onNotify }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [overdueOnly, setOverdueOnly] = useState(false);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [assignee, setAssignee] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getActionItems({
        status: statusFilter,
        priority: priorityFilter,
        overdue: overdueOnly ? 'true' : '',
      });
      setItems(res.data || []);
    } catch (err) {
      setError(err.message || 'Failed to load action items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [statusFilter, priorityFilter, overdueOnly]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await createActionItem({
        title,
        description,
        priority,
        assignee: assignee || null,
        dueDate: dueDate || null,
      });
      setTitle('');
      setDescription('');
      setDueDate('');
      setShowForm(false);
      onNotify?.('Action item created');
      loadItems();
    } catch (err) {
      setError(err.message || 'Failed to create action item');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateActionItem(id, { status: newStatus });
      onNotify?.('Action item updated');
      loadItems();
    } catch (err) {
      setError(err.message || 'Failed to update action item');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this action item?')) return;
    try {
      await deleteActionItem(id);
      onNotify?.('Action item deleted');
      loadItems();
    } catch (err) {
      setError(err.message || 'Failed to delete action item');
    }
  };

  const isOverdue = (item) =>
    item.status !== 'Completed' && item.dueDate && new Date(item.dueDate) < new Date();

  return (
    <div>
      <div className="section-header">
        <div>
          <h1>Preventive Action Items</h1>
          <p className="section-subtitle">Track follow-up engineering tasks from resolved incidents</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowForm((v) => !v)}>
          <Plus size={15} /> {showForm ? 'Cancel' : 'New Action Item'}
        </button>
      </div>

      {error && <div className="form-error">{error}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: '1rem' }}>
          <form onSubmit={handleCreate} className="form">
            <label className="field">
              <span>Title *</span>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Add circuit breaker to payment client" minLength={3} required />
            </label>
            <div className="form-row">
              <label className="field">
                <span>Priority</span>
                <select value={priority} onChange={(e) => setPriority(e.target.value)}>
                  {ACTION_ITEM_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </label>
              <label className="field">
                <span>Assignee</span>
                <select value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                  <option value="">Unassigned</option>
                  {users.map((u) => <option key={u._id} value={u._id}>{u.name}</option>)}
                </select>
              </label>
            </div>
            <div className="form-row">
              <label className="field">
                <span>Due Date</span>
                <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </label>
              <label className="field">
                <span>Description</span>
                <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional details..." />
              </label>
            </div>
            <div className="modal-actions">
              <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                {submitting ? 'Saving...' : 'Create Action Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="filters-bar">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {ACTION_ITEM_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="">All Priorities</option>
          {ACTION_ITEM_PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', cursor: 'pointer' }}>
          <input type="checkbox" checked={overdueOnly} onChange={(e) => setOverdueOnly(e.target.checked)} />
          Overdue only
        </label>
      </div>

      {loading ? (
        <div className="state-box">Loading action items...</div>
      ) : items.length === 0 ? (
        <div className="state-box">
          <CheckSquare size={28} style={{ marginBottom: 8 }} />
          <p>No action items match your filters.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Action Item</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assignee</th>
                <th>Due Date</th>
                <th>Incident</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const pStyle = PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.Medium;
                return (
                  <tr key={item._id}>
                    <td>
                      <div className="row-title">{item.title}</div>
                      {item.description && <div className="row-desc">{item.description}</div>}
                    </td>
                    <td>
                      <span className="badge" style={{ backgroundColor: pStyle.bg, color: pStyle.text, borderColor: pStyle.border }}>
                        {item.priority}
                      </span>
                    </td>
                    <td>
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item._id, e.target.value)}
                      >
                        {ACTION_ITEM_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td>{item.assignee?.name || <span className="muted">Unassigned</span>}</td>
                    <td>
                      {item.dueDate ? (
                        <span className={isOverdue(item) ? 'text-red' : 'muted'}>
                          {new Date(item.dueDate).toLocaleDateString()}
                          {isOverdue(item) ? ' (Overdue)' : ''}
                        </span>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      {item.incident ? (
                        <button className="link-btn" onClick={() => onSelectIncident(item.incident._id)}>
                          {item.incident.title}
                        </button>
                      ) : (
                        <span className="muted">—</span>
                      )}
                    </td>
                    <td>
                      <button className="icon-btn" onClick={() => handleDelete(item._id)} title="Delete">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
