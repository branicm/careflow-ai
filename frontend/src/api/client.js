const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

export const api = {
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),

  getDashboardSummary: (token) => request('/dashboard/summary', { token }),

  getClients: (token) => request('/clients', { token }),
  createClient: (token, payload) => request('/clients', { method: 'POST', body: payload, token }),
  updateClient: (token, id, payload) => request(`/clients/${id}`, { method: 'PUT', body: payload, token }),
  deleteClient: (token, id) => request(`/clients/${id}`, { method: 'DELETE', token }),

  getCaregivers: (token) => request('/caregivers', { token }),
  createCaregiver: (token, payload) => request('/caregivers', { method: 'POST', body: payload, token }),
  updateCaregiver: (token, id, payload) => request(`/caregivers/${id}`, { method: 'PUT', body: payload, token }),
  deleteCaregiver: (token, id) => request(`/caregivers/${id}`, { method: 'DELETE', token }),
};
