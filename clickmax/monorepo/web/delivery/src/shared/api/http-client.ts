import axios from 'axios'

export const temisHttpClient = axios.create({
  baseURL: import.meta.env.VITE_TEMIS_BASE_URL,
  withCredentials: true,
})
