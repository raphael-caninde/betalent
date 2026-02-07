import axios from 'axios';
import { storage } from './storage';

export function restClientBuilder() {
  const restClient = axios.create({
    baseURL: `${import.meta.env.VITE_API_BASE_URL}/admin`,
  });
  restClient.interceptors.request.use((config) => {
    const token = storage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  restClient.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        storage.removeItem('token');
        window.location.href = '/entrar';
      }
      return Promise.reject(error);
    },
  );
  return restClient;
}

export const restClient = restClientBuilder();
