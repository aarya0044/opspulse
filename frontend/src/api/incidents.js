import { apiRequest } from './client';

export function getIncidents(params = {}) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.set(key, String(val));
    }
  });
  const qs = query.toString();
  return apiRequest(`/incidents${qs ? `?${qs}` : ''}`);
}

export function getIncidentById(id) {
  return apiRequest(`/incidents/${id}`);
}

export function createIncident(payload) {
  return apiRequest('/incidents', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateIncident(id, payload) {
  return apiRequest(`/incidents/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteIncident(id) {
  return apiRequest(`/incidents/${id}`, {
    method: 'DELETE',
  });
}

export function getComments(incidentId) {
  return apiRequest(`/incidents/${incidentId}/comments`);
}

export function createComment(incidentId, payload) {
  return apiRequest(`/incidents/${incidentId}/comments`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
