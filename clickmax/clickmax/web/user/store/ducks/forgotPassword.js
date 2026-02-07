import { AuthApi } from '@/api'
import { StorageKeys } from '@/constants'
import { proxy } from 'valtio'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const baseState = {
  isSuccess: false,
  isLoading: false,
  isError: false,
  /**
  * @type {undefined | ErrorData}
  */
  error: undefined
}

const initialState = {
  verifyCode: { ...baseState },
  resetPassword: { ...baseState },
  ...baseState,
}

const state = proxy(initialState)

export const forgotActions = {
  forgotPassword: async (payload) => {
    state.error = initialState.error
    state.isLoading = true

    const response = await AuthApi.sendRedefinition(payload)

    if (response.error) {
      state.isError = true
      state.error = response
      state.isLoading = false

      return
    }

    sessionStorage.setItem(StorageKeys.RECOVERY_EMAIL, payload.email)
    state.isLoading = false
    state.isSuccess = true

    return { isSuccess: state.isSuccess }
  },

  verifyCode: async (payload) => {
    state.verifyCode.error = initialState.error
    state.verifyCode.isLoading = true

    const response = await AuthApi.verifyCode(payload)

    if (response.error) {
      state.verifyCode.isError = true
      state.verifyCode.error = response
      state.verifyCode.isLoading = false

      return { isSuccess: false }
    }

    sessionStorage.setItem(StorageKeys.RECOVERY_EMAIL, payload.email)
    state.verifyCode.isSuccess = true
    state.verifyCode.isLoading = false

    return { isSuccess: true }
  },

  resetPassword: async (payload) => {
    state.resetPassword.error = initialState.error
    state.resetPassword.isLoading = true

    const response = await AuthApi.newPassword(payload)

    if (response.error) {
      state.resetPassword.isError = true
      state.resetPassword.error = response
      state.resetPassword.isLoading = false

      return { isSuccess: false }
    }

    state.resetPassword.isSuccess = true
    state.resetPassword.isLoading = false

    return { isSuccess: true }
  }

}

export { state as forgotStore }
