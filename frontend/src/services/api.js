import axios from 'axios';

const api = axios.create({ baseURL: 'http://localhost:8080/api' });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('gym_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('gym_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  login: (data) => api.post('/auth/login', data),
};

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats'),
};

export const trainersApi = {
  getAll: (params) => api.get('/trainers', { params }),
  getById: (id) => api.get(`/trainers/${id}`),
  create: (data) => api.post('/trainers', data),
  update: (id, data) => api.put(`/trainers/${id}`, data),
  delete: (id) => api.delete(`/trainers/${id}`),
};

export const membersApi = {
  getAll: (params) => api.get('/members', { params }),
  getById: (id) => api.get(`/members/${id}`),
  create: (data) => api.post('/members', data),
  update: (id, data) => api.put(`/members/${id}`, data),
  delete: (id) => api.delete(`/members/${id}`),
  checkIn: (id) => api.post(`/members/${id}/checkin`),
  checkOut: (id) => api.post(`/members/${id}/checkout`),
};

export const plansApi = {
  getAll: () => api.get('/subscription-plans'),
  create: (data) => api.post('/subscription-plans', data),
  update: (id, data) => api.put(`/subscription-plans/${id}`, data),
  delete: (id) => api.delete(`/subscription-plans/${id}`),
};

export const subscriptionsApi = {
  getAll: (params) => api.get('/subscriptions', { params }),
  enroll: (data) => api.post('/subscriptions', data),
  expiringSoon: () => api.get('/subscriptions/expiring-soon'),
};

export const paymentsApi = {
  getAll: (params) => api.get('/payments', { params }),
  create: (data) => api.post('/payments', data),
  revenueSummary: () => api.get('/payments/revenue-summary'),
};

export const workoutsApi = {
  getAll: (params) => api.get('/workouts', { params }),
  create: (data) => api.post('/workouts', data),
  update: (id, data) => api.put(`/workouts/${id}`, data),
  delete: (id) => api.delete(`/workouts/${id}`),
};

export const dietPlansApi = {
  getAll: () => api.get('/diet-plans'),
  getById: (id) => api.get(`/diet-plans/${id}`),
  create: (data) => api.post('/diet-plans', data),
  update: (id, data) => api.put(`/diet-plans/${id}`, data),
  delete: (id) => api.delete(`/diet-plans/${id}`),
};

export const trainerPlansApi = {
  getAll: (params) => api.get('/trainer-plans', { params }),
  getById: (id) => api.get(`/trainer-plans/${id}`),
  create: (data) => api.post('/trainer-plans', data),
  update: (id, data) => api.put(`/trainer-plans/${id}`, data),
  delete: (id) => api.delete(`/trainer-plans/${id}`),
};

export const attendanceApi = {
  getAll: (params) => api.get('/attendance', { params }),
  getToday: () => api.get('/attendance/today'),
};

export const progressApi = {
  getByMember: (memberId) => api.get(`/progress/${memberId}`),
  create: (memberId, data) => api.post(`/progress/${memberId}`, data),
};

export default api;
