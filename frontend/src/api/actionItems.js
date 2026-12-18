import { apiRequest } from './client';

export function getActionItems(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.set(k, String(v));
  });
  const qs = query.toString();
  return apiRequest(`/action-items${qs ? `?${qs}` : ''}`);
}

export function createActionItem(payload) {
  return apiRequest('/action-items', { method: 'POST', body: JSON.stringify(payload) });
}

export function updateActionItem(id, payload) {
  return apiRequest(`/action-items/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export function deleteActionItem(id) {
  return apiRequest(`/action-items/${id}`, { method: 'DELETE' });
}
