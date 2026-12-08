import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: `${API_BASE_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

export function registerCustomer(payload) {
  return api.post('/auth/register', payload);
}

export function loginUser(payload) {
  return api.post('/auth/login', payload);
}

export function fetchHubs() {
  return api.get('/hubs');
}

export function updateHub(hubId, payload) {
  return api.patch(`/hubs/${hubId}`, payload);
}

export function bookParcel(payload) {
  return api.post('/parcels', payload);
}

export function fetchMyParcels() {
  return api.get('/parcels/my');
}

export function cancelParcel(idOrTrackingId) {
  return api.patch(`/parcels/${idOrTrackingId}/cancel`);
}

export function updateParcelStatus(idOrTrackingId, status) {
  return api.patch(`/parcels/${idOrTrackingId}/status`, { status });
}

export default api;
