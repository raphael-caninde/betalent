import axios from 'axios';
import { storage } from './storage';

export function restClientBuilder() {
  const restClient = axios.create({
    baseURL: `${import.meta.env.VITE_API_BASE_URL}/s3/event`,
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

export const restClientS3 = restClientBuilder();
