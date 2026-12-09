// Thin fetch wrapper: sends the session cookie and turns API errors into thrown Errors.
const BASE = import.meta.env.VITE_API_URL || '/api';

async function request(path, { method = 'GET', body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

export const api = {
  signup: b => request('/auth/signup', { method: 'POST', body: b }),
  login: b => request('/auth/login', { method: 'POST', body: b }),
  me: () => request('/auth/me'),
  logout: () => request('/auth/logout', { method: 'POST' }),

  pets: (q = '', type = 'All') => request(`/pets?q=${encodeURIComponent(q)}&type=${encodeURIComponent(type)}`),
  pet: id => request(`/pets/${id}`),
  addPet: b => request('/pets', { method: 'POST', body: b }),
  togglePet: id => request(`/pets/${id}/status`, { method: 'PATCH' }),
  deletePet: id => request(`/pets/${id}`, { method: 'DELETE' }),

  applications: () => request('/applications'),
  apply: b => request('/applications', { method: 'POST', body: b }),
  setBackground: (id, bg) => request(`/applications/${id}/background`, { method: 'PATCH', body: { bg } }),
  decide: (id, status) => request(`/applications/${id}/decision`, { method: 'PATCH', body: { status } }),

  messages: () => request('/messages'),
  sendMessage: b => request('/messages', { method: 'POST', body: b })
};
