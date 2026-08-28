import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT token if present in localStorage
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('ekh_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Auth API
export const authApi = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  demoSwitch: (targetRole) => api.post('/auth/demo-switch', { targetRole })
};

// Documents & Repository API
export const docsApi = {
  getDocuments: (params) => api.get('/documents', { params }),
  getDocumentById: (id) => api.get(`/documents/${id}`),
  createDocument: (data) => api.post('/documents', data),
  updateDocument: (id, data) => api.put(`/documents/${id}`, data),
  deleteDocument: (id) => api.delete(`/documents/${id}`),
  uploadAndIngest: (formData) => api.post('/documents/upload-ingest', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  exportDocumentUrl: (id, format = 'markdown') => `/api/documents/${id}/export?format=${format}`
};

// FAQ API
export const faqApi = {
  getFAQs: (params) => api.get('/faqs', { params }),
  createFAQ: (data) => api.post('/faqs', data),
  voteFAQ: (id, type) => api.post(`/faqs/${id}/vote`, { type }),
  deleteFAQ: (id) => api.delete(`/faqs/${id}`)
};

// AI Engine API
export const aiApi = {
  semanticSearch: (data) => api.post('/ai/semantic-search', data),
  askAssistant: (question) => api.post('/ai/ask', { question }),
  summarizeDoc: (data) => api.post('/ai/summarize', data),
  generateFAQs: (data) => api.post('/ai/generate-faqs', data)
};

// Analytics & Governance API
export const analyticsApi = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getAuditLogs: (params) => api.get('/analytics/audit-logs', { params })
};

// Admin User Management API
export const userApi = {
  getUsers: () => api.get('/users'),
  updateRole: (id, data) => api.put(`/users/${id}/role`, data)
};

// System Health API
export const healthApi = {
  getHealth: () => api.get('/health')
};

export default api;
