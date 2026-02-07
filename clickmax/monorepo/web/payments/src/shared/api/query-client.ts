import { QueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'

export const queryClient = new QueryClient({
  defaultOptions: {
    mutations: {
      onError() {},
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
