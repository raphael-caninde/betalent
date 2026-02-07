import axios from 'axios';
import { storage } from './storage';

export function restClientBuilder(subdomain?: string) {
  const restClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL.replace(
      'api',
      subdomain ?? 'api',
    ),
  });
  restClient.interceptors.request.use((config) => {
    const token = storage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });
  return restClient;
}

export const restClient = restClientBuilder();
