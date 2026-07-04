import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  timeout: 30000,
});

// Request interceptor - add auth token
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('ssp_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle errors
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('ssp_token');
      localStorage.removeItem('ssp_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default API;

// Auth API
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  me: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
  changePassword: (data) => API.put('/auth/password', data),
  forgotPassword: (email) => API.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => API.put(`/auth/reset-password/${token}`, { password }),
};

// Subjects API
export const subjectsAPI = {
  getAll: () => API.get('/subjects'),
  create: (data) => API.post('/subjects', data),
  update: (id, data) => API.put(`/subjects/${id}`, data),
  delete: (id) => API.delete(`/subjects/${id}`),
  addUnit: (id, data) => API.post(`/subjects/${id}/units`, data),
  updateTopic: (subjectId, unitId, topicId, data) =>
    API.patch(`/subjects/${subjectId}/units/${unitId}/topics/${topicId}`, data),
};

// Plans API
export const plansAPI = {
  getAll: (startDate, endDate) => API.get('/plans', { params: { startDate, endDate } }),
  getToday: () => API.get('/plans/today'),
  generate: (data) => API.post('/plans/generate', data),
  updateSession: (planId, sessionId, data) => API.patch(`/plans/${planId}/sessions/${sessionId}`, data),
};

// Topics API
export const topicsAPI = {
  getAll: (params) => API.get('/topics', { params }),
};

// Revision API
export const revisionAPI = {
  getAll: () => API.get('/revision'),
  getDue: () => API.get('/revision/due'),
  create: (data) => API.post('/revision', data),
  complete: (id) => API.patch(`/revision/${id}/complete`),
};

// Progress API
export const progressAPI = {
  getOverview: () => API.get('/progress/overview'),
};

// AI API
export const aiAPI = {
  chat: (message, history) => API.post('/ai/chat', { message, history }),
  explain: (topic, subject, level) => API.post('/ai/explain', { topic, subject, level }),
  vivaQuestions: (topic, subject, count, difficulty) =>
    API.post('/ai/viva-questions', { topic, subject, count, difficulty }),
  summarize: (text, type) => API.post('/ai/summarize', { text, type }),
};

// Syllabus API
export const syllabusAPI = {
  upload: (formData) => API.post('/syllabus/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
};

// Exams API
export const examsAPI = {
  getAll: () => API.get('/exams'),
  create: (data) => API.post('/exams', data),
  update: (id, data) => API.put(`/exams/${id}`, data),
  delete: (id) => API.delete(`/exams/${id}`),
};
