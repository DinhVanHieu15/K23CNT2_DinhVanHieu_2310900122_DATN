import axios from 'axios';

function normalizeApiBaseUrl(value?: string): string {
  const baseUrl = (value || '/api').replace(/\/+$/, '');
  if (!baseUrl || baseUrl === '/') return '/api';
  return baseUrl.endsWith('/api') ? baseUrl : `${baseUrl}/api`;
}

export const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'X-Requested-With': 'XMLHttpRequest'
  }
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (!['/login', '/signup', '/forget-password'].includes(window.location.pathname)) {
        window.location.replace('/login?session=expired');
      }
    }
    return Promise.reject(error);
  }
);
