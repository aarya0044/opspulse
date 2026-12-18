import { apiRequest } from './client';

export function getPostmortems() {
  return apiRequest('/postmortems');
}

export function getPostmortemByIncident(incidentId) {
  return apiRequest(`/postmortems/incident/${incidentId}`);
}

export function generatePostmortem(incidentId) {
  return apiRequest(`/postmortems/generate/${incidentId}`, { method: 'POST' });
}

export function updatePostmortem(id, payload) {
  return apiRequest(`/postmortems/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}
