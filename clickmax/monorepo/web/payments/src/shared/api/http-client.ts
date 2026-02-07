import axios from 'axios'

function getClientBaseURL() {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_CLICKMAX_PAYMENTS_API_URI
  }
  return process.env.CLICKMAX_PAYMENTS_API_BASE_URL
}

export const paymentsHttpClient = axios.create({
  withCredentials: true,
  baseURL: getClientBaseURL(),
})

export interface ErrorResponse {
  code: string
}
