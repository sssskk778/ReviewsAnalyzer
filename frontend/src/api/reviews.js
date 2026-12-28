import { request, toPage } from './client.js';

export const api = {
  projects: (query, signal) => request('/projects', { query, signal }).then(toPage),
  project: (id, signal) => request(`/projects/${id}`, { signal }),
  addProject: (body) => request('/projects', { method: 'POST', body }),
  updateProject: (id, body) => request(`/projects/${id}`, { method: 'PUT', body }),
  deleteProject: (id) => request(`/projects/${id}`, { method: 'DELETE' }),
  analyses: (id, query, signal) => request(`/projects/${id}/analyses`, { query, signal }).then(toPage),
  startAnalysis: (id) => request(`/projects/${id}/analyses`, { method: 'POST' }),
  analysis: (id, signal) => request(`/analyses/${id}`, { signal }),
  notifications: (signal) => request('/notifications', { signal }),
  readNotification: (id) => request(`/notifications/${id}/read`, { method: 'DELETE' }),
  readAllNotifications: () => request('/notifications/read-all', { method: 'DELETE' }),
  me: (signal) => request('/users/me', { signal }),
  updateName: (name) => request('/users/me', { method: 'PUT', body: { name } }),
  avatar: (signal) => request('/users/me/avatar', { signal, image: true }),
  uploadAvatar: (file) => {
    const body = new FormData();
    body.append('file', file);
    return request('/users/me/avatar', { method: 'POST', body });
  },
  deleteAvatar: () => request('/users/me/avatar', { method: 'DELETE' }),
  contact: (body) => request('/public/contact', { method: 'POST', body, publicRequest: true }),
};

export const marketplaceNames = { WILDBERRIES: 'Wildberries', OZON: 'Ozon' };
export const statusNames = {
  PENDING: 'В очереди',
  PROCESSING: 'В обработке',
  COMPLETED: 'Завершён',
  FAILED: 'Ошибка',
  NO_DATA: 'Нет данных',
};

export function isActive(status) {
  return status === 'PENDING' || status === 'PROCESSING';
}

export function article(project) {
  return project.marketplaceUrl?.match(/\/catalog\/(\d+)(?:\/|$)/)?.[1];
}

export function httpUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function formatDate(value, withTime = false, seconds = false) {
  if (!value) return '—';
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '—';
  const options = { day: 'numeric', month: 'short', year: 'numeric' };
  if (withTime) Object.assign(options, { hour: '2-digit', minute: '2-digit' });
  if (seconds) options.second = '2-digit';
  return new Intl.DateTimeFormat('ru-RU', options).format(date).replace(/\sг\./, '');
}

export const number = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
