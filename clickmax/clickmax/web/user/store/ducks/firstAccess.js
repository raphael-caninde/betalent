import { AuthApi } from '@/api'
import { proxy } from 'valtio'

const initialState = {
  isSuccess: false,
  isLoading: false,
  isError: false,
  firstLoading: true,
  error: undefined
}

const state = proxy(initialState)

export const firstAccessActions = {
  verifyToken: async (startSectionData) => {
    const response = await AuthApi.verifyToken(startSectionData)
    if (!response.ok) {
      state.isError = true
      state.error = response

      return { isError: state.isError }
    }

    state.firstLoading = false
    return { isError: state.isError }
  },
  definePassword: async (resetPasswordData) => {
    state.error = initialState.error
    state.isLoading = true

    const responseResetPassword = await AuthApi.newPassword(resetPasswordData)
    if (responseResetPassword.error) {
      state.isError = true
      state.error = responseResetPassword
      state.isLoading = false
      return state
    }
    state.isSuccess = true
    state.isLoading = false

    return state
  }
}

export { state as firstAccessStore }
