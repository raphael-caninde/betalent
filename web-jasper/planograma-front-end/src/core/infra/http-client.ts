import axios from 'axios'

import { getErrorFromAxios } from './helpers/get-error-from-axios'

export const baseURL = import.meta.env.VITE_API_BASE_URL

export const HttpClient = axios.create({
  baseURL: baseURL
})

export const HttpClientWithoutTenant = axios.create({
  baseURL: baseURL.replace('/tenant', '')
})

HttpClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  const tenantId = localStorage.getItem('tenantId')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
    config.headers.set('tenant', tenantId)
  }
  return config
})

HttpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorMessage = getErrorFromAxios(error)

    return Promise.reject(new Error(errorMessage))
  }
)

HttpClientWithoutTenant.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

HttpClientWithoutTenant.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorMessage = getErrorFromAxios(error)

    return Promise.reject(new Error(errorMessage))
  }
)
