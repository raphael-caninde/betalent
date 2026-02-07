import { QueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { getErrorMessage } from '../lib/i18n/get-error-message.js'
import { appToast } from '../ui/toast/index.jsx'
import type { ErrorResponse } from './http-client.js'

export const queryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      onError(error) {
        if ((error as AxiosError<ErrorResponse>).response?.data.code === 'PLAN_EXCEEDED') {
          if (typeof window !== 'undefined') {
            if ((error as AxiosError<ErrorResponse>).response?.data.reason === 'pages') {
              window.top?.postMessage('cm-funnel-builder/modal-pages', '*')
            } else {
              window.top?.postMessage('cm-funnel-builder/modal-products', '*')
            }
          }
          return
        }
        appToast.error({
          title: 'Oops',
          description: getErrorMessage(
            (error as AxiosError<ErrorResponse>).response?.data.code || '',
          ),
        })
      },
    },
    queries: {
      retry(_, error) {
        if (error instanceof AxiosError && error.status === 404) {
          return false
        }

        return true
      },
    },
  },
})

export const baseQueryOptions = {
  staleTime: 1000 * 60,
  refetchOnWindowFocus: false,
  retry: 1,
}

export const getQueryClient = () => queryClient
