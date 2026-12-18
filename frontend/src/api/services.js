import { apiRequest } from './client';

export function getServices() {
  return apiRequest('/services');
}

export function createService(payload) {
  return apiRequest('/services', { method: 'POST', body: JSON.stringify(payload) });
}

export function updateService(id, payload) {
  return apiRequest(`/services/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
}

export function deleteService(id) {
  return apiRequest(`/services/${id}`, { method: 'DELETE' });
}
