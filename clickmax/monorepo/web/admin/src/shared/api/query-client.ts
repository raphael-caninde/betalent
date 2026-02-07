import { QueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { getErrorMessage } from '../lib/i18n/get-error-message'
import { appToast } from '../ui/toast'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry(_, error) {
        if (error instanceof AxiosError && error.status === 401) {
          window.location.href = import.meta.env.VITE_USER_BASE_URL
          return false
        }

        if (error instanceof AxiosError && error.status === 404) {
          return false
        }

        return true
      },
    },
    mutations: {
      onError(error) {
        appToast.error({
          title: 'Oops',
          description: getErrorMessage(
            (error as AxiosError<{ code: string }>).response?.data.code || '',
          ),
        })
      },
    },
  },
})

export const baseQueryOptions = {
  staleTime: 1000 * 60,
  refetchOnWindowFocus: false,
}

export const getQueryClient = () => queryClient
