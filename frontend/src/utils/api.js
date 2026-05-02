// src/utils/api.js
const BASE_URL = import.meta.env.VITE_API_URL || '/api';

function getToken() {
  return localStorage.getItem('taskflow_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  auth: {
    login: (body) => request('/auth/login', { method: 'POST', body }),
    signup: (body) => request('/auth/signup', { method: 'POST', body }),
    me: () => request('/auth/me'),
  },
  tasks: {
    list: (params = {}) => request('/tasks?' + new URLSearchParams(params)),
    get: (id) => request(`/tasks/${id}`),
    create: (body) => request('/tasks', { method: 'POST', body }),
    update: (id, body) => request(`/tasks/${id}`, { method: 'PUT', body }),
    delete: (id) => request(`/tasks/${id}`, { method: 'DELETE' }),
  },
  projects: {
    list: () => request('/projects'),
    get: (id) => request(`/projects/${id}`),
    create: (body) => request('/projects', { method: 'POST', body }),
    update: (id, body) => request(`/projects/${id}`, { method: 'PUT', body }),
    delete: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
  },
  users: {
    list: () => request('/users'),
    stats: () => request('/users/stats'),
    myStats: () => request('/users/my-stats'),
    create: (body) => request('/users', { method: 'POST', body }),
    changeRole: (id, role) => request(`/users/${id}/role`, { method: 'PATCH', body: { role } }),
    delete: (id) => request(`/users/${id}`, { method: 'DELETE' }),
  },
};
