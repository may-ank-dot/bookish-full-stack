import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('bookiss_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('bookiss_token');
      localStorage.removeItem('bookiss_role');
    }
    if (error.response?.status === 429) {
      error.message = 'Too many requests. Please wait a moment and try again.';
    }
    return Promise.reject(error);
  }
);

export default api;