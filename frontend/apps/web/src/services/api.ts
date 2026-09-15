/**
 * @fileoverview SECUREGUARD Frontend API Client
 * Axios instance with JWT bearer interceptor, automatic token refresh, and typed methods.
 */

import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT access token to outgoing requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('secureguard_access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Handle 401 Unauthorized with token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('secureguard_refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post('/api/auth/refresh', { refreshToken });
          const newTokens = res.data.data.tokens;
          localStorage.setItem('secureguard_access_token', newTokens.accessToken);
          localStorage.setItem('secureguard_refresh_token', newTokens.refreshToken);
          originalRequest.headers.Authorization = `Bearer ${newTokens.accessToken}`;
          return api(originalRequest);
        } catch (refreshErr) {
          localStorage.removeItem('secureguard_access_token');
          localStorage.removeItem('secureguard_refresh_token');
          localStorage.removeItem('secureguard_user');
          window.location.href = '/login';
        }
      } else {
        localStorage.removeItem('secureguard_user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
