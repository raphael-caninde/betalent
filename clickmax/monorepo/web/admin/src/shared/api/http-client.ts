import axios, { AxiosError } from 'axios'
import { stringify } from 'qs'

export interface ErrorResponse {
  code: string
}

export const adminHttpClient = axios.create({
  baseURL: import.meta.env.VITE_ADMIN_API_BASE_URL,
  withCredentials: true,
  paramsSerializer: (params) => stringify(params, { arrayFormat: 'repeat' }),
})

export const temisHttpClient = axios.create({
  baseURL: import.meta.env.VITE_TEMIS_BASE_URL,
  withCredentials: true,
})

export const isNetworkError = (error: unknown): error is AxiosError =>
  (error as AxiosError | null)?.code === AxiosError.ERR_NETWORK
