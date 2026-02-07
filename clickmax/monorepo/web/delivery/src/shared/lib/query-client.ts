import { QueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { appToast } from '../ui/toast'
import { getErrorMessage } from './i18n/get-error-message'

export const queryClient = new QueryClient({
  defaultOptions: {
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
