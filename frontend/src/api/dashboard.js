import { apiRequest } from './client';

export function getDashboardStats() {
  return apiRequest('/dashboard/stats');
}

export function getUsers() {
  return apiRequest('/users');
}

export function getHealth() {
  return apiRequest('/health');
}
