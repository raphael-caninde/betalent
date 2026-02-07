import { QueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { openExceededModal } from '@/store/modals/open-modals'
import { getErrorMessage } from '../lib/i18n/get-error-message'
import { appToast } from '../ui/toast'
import type { ErrorResponse } from './http-client'

export const queryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      onError(error) {
        if ((error as AxiosError<ErrorResponse>).response?.data.code === 'PLAN_EXCEEDED') {
          void openExceededModal({
            type: (error as AxiosError<ErrorResponse>).response?.data.reason,
          })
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
}

export const getQueryClient = () => queryClient
