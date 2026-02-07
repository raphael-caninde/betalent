import axios, { AxiosError } from 'axios'

export interface ErrorResponse {
  code: string
}

export const platformHttpClient = axios.create({
  baseURL: import.meta.env.VITE_PLATFORM_API_BASE_URL,
  withCredentials: true,
})

export const workflowHttpClient = axios.create({
  baseURL: import.meta.env.VITE_FLOWS_API_BASE_URL,
  withCredentials: true,
})

export const crmHttpClient = axios.create({
  baseURL: import.meta.env.VITE_CRM_BASE_URL,
  withCredentials: true,
})

export const productsHttpClient = axios.create({
  baseURL: import.meta.env.VITE_PRODUCTS_BASE_URL,
  withCredentials: true,
})

export const hermesHttpClient = axios.create({
  baseURL: import.meta.env.VITE_HERMES_API_BASE_URL,
  withCredentials: true,
})

export const editorHttpClient = axios.create({
  baseURL: import.meta.env.VITE_EDITOR_API_BASE_URL,
  withCredentials: true,
})

export const temisHttpClient = axios.create({
  baseURL: import.meta.env.VITE_TEMIS_BASE_URL,
  withCredentials: true,
})

export const isNetworkError = (error: unknown): error is AxiosError =>
  (error as AxiosError | null)?.code === AxiosError.ERR_NETWORK
