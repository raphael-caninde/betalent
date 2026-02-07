import axios from 'axios'
import { stringify } from 'qs'

/** @deprecated Use AxiosError */
export type ErrorResponse = {
  code: string
  message: string
  reason?:
    | 'default'
    | 'funnels'
    | 'pages'
    | 'projects'
    | 'products'
    | 'template'
    | 'lists'
    | 'tags'
    | undefined
}

axios.defaults.paramsSerializer = (params) => stringify(params, { arrayFormat: 'repeat' })
axios.defaults.withCredentials = true

export const platformHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_PLATFORM_API_BASE_URL}`,
  headers: {
    'Cache-Control': 'no-cache',
  },
})

export const productHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_PRODUCTS_BASE_URL}`,
})

export const funnelBuilderHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_FUNNELS_API_BASE_URL}`,
})

export const crmHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_CRM_BASE_URL}`,
})

export const paymentHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_PAYMENTS_API_BASE_URL}`,
})

export const workflowHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_FLOWS_API_BASE_URL}`,
})

export const affiliatesHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_AFFILIATES_BASE_URL}`,
})

export const hermesHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_HERMES_API_BASE_URL}`,
})

export const editorHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_EDITOR_API_BASE_URL}/api`,
})

export const temisHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_TEMIS_BASE_URL}`,
  withCredentials: true,
})
