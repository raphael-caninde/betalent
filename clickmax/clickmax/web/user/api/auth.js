import { AuthSchema } from '@/schemas'
import { ClientApi } from './api'

const AuthApi = {
  /**
 *
 * @param {{email: string; password: string; remember?: boolean}} payload
 *
 */
  signIn: async (payload) => {
    try {
      const response = await ClientApi.post('/session', AuthSchema.signIn.parse(payload))

      return response.json()
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  sendRedefinition: async (payload) => {
    try {
      const response = await ClientApi.post('/send-redefinition', AuthSchema.forgotPassword.parse(payload))

      if (!response.ok) {
        return response.json()
      }

      return { ok: true }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  verifyCode: async (payload) => {
    try {
      const response = await ClientApi.post('/verify-code', AuthSchema.verifyCode.parse(payload))

      if (!response.ok) {
        return response.json()
      }

      return { ok: true }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  newPassword: async (payload) => {
    try {
      const response = await ClientApi.post('/reset-password', payload)
      if (!response.ok) {
        return response.json()
      }

      return { ok: true }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  logout: async () => {
    try {
      const response = await ClientApi.delete('/session')

      if (!response.ok) {
        return response.json()
      }

      return { ok: true }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },
  verifyToken: async (payload) => {
    try {
      const response = await ClientApi.post('/verify-token', payload)
      return { ok: response.ok }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  acceptTerms: async (payload) => {
    try {
      const response = await ClientApi.post('/acceptances', payload)

      if (!response.ok) {
        return response.json()
      }

      return { ok: true }
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  },

  getIp: async () => {
    try {
      const response = await fetch('https://api.ipify.org?format=json')
      const data = await response.json()

      return data.ip
    } catch (error) {
      return {
        error: true,
        code: 'INTERNAL_ERROR',
        field: ''
      }
    }
  }
}

export default AuthApi
