
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    Accept: 'application/json',
  },
  timeout: 10000,
});

// Menambahkan Bearer Token secara otomatis
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('chipshop_token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
