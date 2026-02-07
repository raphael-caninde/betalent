import { QueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { isNetworkError } from '@/shared/api/http-client'
import { getErrorMessage } from '@/shared/lib/i18n/get-error-message'
import { appToast } from '@/shared/ui/toast'

export const queryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      onError(error) {
        const { title, description } = getErrorMessage(
          (error as AxiosError<{ message: string }>).response?.data.message,
        )
        appToast.error({ title, description })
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
  retry(failureCount: number, error: unknown) {
    return failureCount < 2 && (!isNetworkError(error) || failureCount < 1)
  },
}
