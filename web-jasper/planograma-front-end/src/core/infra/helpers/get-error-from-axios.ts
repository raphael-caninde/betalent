import { AxiosError } from 'axios'

export function getErrorFromAxios(error: unknown) {
  const unknownErrorMessage = 'Unknown Error'
  if (error instanceof AxiosError) {
    const errorMessage = error?.response?.data?.error || error?.message || unknownErrorMessage
    return errorMessage as string
  }
  if (error instanceof Error) {
    const errorMessage = error?.message || unknownErrorMessage
    return errorMessage
  }
  return unknownErrorMessage
}
