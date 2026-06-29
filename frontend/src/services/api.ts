import axios, { type AxiosInstance } from 'axios';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' }
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh
let isRefreshing = false;
let failedQueue: Array<{ resolve: (v: string) => void; reject: (e: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error);
    else prom.resolve(token!);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const { data } = await api.post('/auth/refresh');
        const { accessToken } = data.data;
        localStorage.setItem('accessToken', accessToken);
        api.defaults.headers.common.Authorization = `Bearer ${accessToken}`;
        processQueue(null, accessToken);
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.patch('/auth/change-password', data),
};

// Resume API
export const resumeApi = {
  getAll: (params?: Record<string, string>) => api.get('/resumes', { params }),
  getById: (id: string) => api.get(`/resumes/${id}`),
  create: (data: unknown) => api.post('/resumes', data),
  update: (id: string, data: unknown) => api.put(`/resumes/${id}`, data),
  delete: (id: string) => api.delete(`/resumes/${id}`),
  scanATS: (id: string, jobDescription?: string) =>
    api.post(`/resumes/${id}/ats-scan`, { jobDescription }),
  getAIFeedback: (id: string) => api.post(`/resumes/${id}/ai-feedback`),
  generateSummary: (profileData: unknown) =>
    api.post('/resumes/generate-summary', { profileData }),
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  }
};

// Interview API
export const interviewApi = {
  getAll: (params?: Record<string, string>) => api.get('/interviews', { params }),
  getById: (id: string) => api.get(`/interviews/${id}`),
  create: (data: unknown) => api.post('/interviews', data),
  submitAnswer: (id: string, questionId: string, answer: string) =>
    api.post(`/interviews/${id}/answer`, { questionId, answer }),
  complete: (id: string) => api.post(`/interviews/${id}/complete`),
  delete: (id: string) => api.delete(`/interviews/${id}`),
};

// User API
export const userApi = {
  updateProfile: (data: unknown) => api.patch('/users/profile', data),
  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getPublicProfile: (id: string) => api.get(`/users/${id}/public`),
};

// Notification API
export const notificationApi = {
  getAll: (params?: Record<string, string>) => api.get('/notifications', { params }),
  markRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  delete: (id: string) => api.delete(`/notifications/${id}`),
};

// Analytics API
export const analyticsApi = {
  getMyAnalytics: () => api.get('/analytics/me'),
  getAdminAnalytics: () => api.get('/analytics/admin'),
};

// Admin API
export const adminApi = {
  getUsers: (params?: Record<string, string>) => api.get('/admin/users', { params }),
  updateRole: (id: string, role: string) => api.patch(`/admin/users/${id}/role`, { role }),
  toggleStatus: (id: string) => api.patch(`/admin/users/${id}/status`),
};

export default api;
