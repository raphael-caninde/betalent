import axios from 'axios'

export interface ErrorResponse {
  code: string
  reason?: string
}

export const platformHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_PLATFORM_API_BASE_URL}`,
  withCredentials: true,
})

export const productHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_PRODUCTS_BASE_URL}`,
  withCredentials: true,
})

export const funnelBuilderHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_FUNNELS_API_BASE_URL}`,
  withCredentials: true,
})

export const crmHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_CRM_BASE_URL}`,
  withCredentials: true,
})

export const paymentHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_PAYMENTS_API_BASE_URL}`,
  withCredentials: true,
})

export const workflowHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_FLOWS_API_BASE_URL}`,
  withCredentials: true,
})

export const temisHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_TEMIS_BASE_URL}`,
  withCredentials: true,
})

export const hermesHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_HERMES_API_BASE_URL}`,
  withCredentials: true,
})
