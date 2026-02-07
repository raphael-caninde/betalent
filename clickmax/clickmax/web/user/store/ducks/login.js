import { AuthApi } from '@/api'
import { proxy } from 'valtio'

/**
 *
 * @typedef {Object} ErrorData
 * @property {string} field
 * @property {string} code
 */

const initialState = {
  logout: false,
  isSuccess: false,
  isLoading: false,
  isError: false,
  /**
  * @type {undefined | ErrorData}
  */
  error: undefined
}

const state = proxy(initialState)

export const loginActions = {
  signIn: async (payload) => {
    state.error = initialState.error
    state.logout = false
    state.isLoading = true

    const response = await AuthApi.signIn(payload)

    if (response.error) {
      state.isError = true
      state.error = response
      state.isLoading = false

      return { isSuccess: false }
    }

    state.isSuccess = true
    state.isLoading = false
    sessionStorage.setItem('membersToken', response.membersToken)

    return { isSuccess: true, response }
  },

  logout: async () => {
    state.error = initialState.error
    state.isLoading = true

    const response = await AuthApi.logout()

    if (response.error) {
      state.isError = true
      state.error = response
      state.isLoading = false

      return
    }

    state.logout = true
    state.isLoading = false

    return { loggedOut: state.logout }
  }
}

export { state as loginStore }
