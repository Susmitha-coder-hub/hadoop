import axios from 'axios';
import { API_URL } from '../utils/constants';

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

const isExpiredTokenError = (error) => {
  const detail = error.response?.data?.detail;
  return error.response?.status === 401 || (
    error.response?.status === 403 &&
    typeof detail === 'string' &&
    detail.toLowerCase().includes('invalid or expired token')
  );
};

const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('refresh');
  localStorage.removeItem('user');
  localStorage.removeItem('role');
};

// Request Interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (isExpiredTokenError(error) && !originalRequest?._retry) {
      const refresh = localStorage.getItem('refresh');
      if (refresh) {
        originalRequest._retry = true;
        try {
          const response = await axios.post(`${API_URL}/auth/refresh/`, { refresh });
          localStorage.setItem('token', response.data.access);
          localStorage.setItem('refresh', response.data.refresh);
          originalRequest.headers.Authorization = `Bearer ${response.data.access}`;
          return axiosInstance(originalRequest);
        } catch {
          clearSession();
        }
      }
    }
    if (isExpiredTokenError(error)) {
      clearSession();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
