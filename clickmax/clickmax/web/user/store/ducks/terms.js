import { AuthApi } from '@/api'
import { proxy } from 'valtio'

const state = proxy({
  isSuccess: false,
  isLoading: false,
  isError: false,
  errorMessage: '',
})

export const termsActions = {
  acceptTerms: async (payload) => {
    state.isLoading = true
    const ip = await AuthApi.getIp()
    const response = await AuthApi.acceptTerms({ ...payload, metadata: { ...payload.metadata, ip_address: ip } })

    if (response.ok) {
      state.isSuccess = true
    } else {
      state.isError = true
    }

    state.isLoading = false

    return state
  }
}

export { state as termsStore }
