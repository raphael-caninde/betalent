import { getErrorFromAxios } from '@/core/infra/helpers/get-error-from-axios'
import { HttpClient } from '@/core/infra/http-client'

import {
  type ForgotPasswordInput,
  type IdentityUser,
  identityUserFromJson,
  type LoginInput,
  meFromJson,
  type ResetPasswordInput,
  type UpdatePasswordBody
} from '../model/models/identity-user'

export const IdentityService = {
  login: async (input: LoginInput) => {
    try {
      const response = await HttpClient.post<{ token: string; user: Record<string, any> }>(
        '/login',
        input
      )
      if (!response || !response?.data?.token || !response?.data?.user)
        throw new Error('Unknown Error')
      const {
        data: { token, user }
      } = response
      const identityUser: IdentityUser = identityUserFromJson(user)
      localStorage.setItem('token', token)
      localStorage.setItem('tenantId', identityUser.tenantId.toString())
      localStorage.setItem('isWebjasper', user.is_webjasper_user)
      return { token, user: identityUser }
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  me: async () => {
    const { data } = await HttpClient.get<{ data: Record<string, any> }>('/me', {
      headers: {
        tenant: localStorage.getItem('tenantId')
      }
    })

    const meFormatted = { ...meFromJson(data.data) }
    localStorage.setItem('isWebjasper', `${meFormatted.isWebjasperUser}`)
    return meFormatted
  },
  logout: async () => {
    try {
      await HttpClient.post('/logout')
    } catch (error: unknown) {
      const errorMessage = getErrorFromAxios(error)
      throw new Error(errorMessage)
    }
  },
  forgotPassword: async (input: ForgotPasswordInput) => {
    try {
      const response = await HttpClient.post<{ success: string }>('/forgot-password', input)
      if (!response) throw new Error('Unknown Error')
      return response.data.success
    } catch (error: unknown) {
      throw new Error('Erro ao enviar o email!')
    }
  },
  resetPassword: async (input: ResetPasswordInput) => {
    try {
      const response = await HttpClient.post<{ success: string }>('/reset-password', input)
      if (!response) throw new Error('Unknown Error')
      return response.data.success
    } catch (error: unknown) {
      throw new Error('Erro ao redefinir senha!')
    }
  },
  updatePassword: async ({ actualPassword, passwodConfirmation, password }: UpdatePasswordBody) => {
    try {
      const response = await HttpClient.patch<{ success: string }>('/update-password', {
        actual_password: actualPassword,
        password,
        password_confirmation: passwodConfirmation
      })
      if (!response) throw new Error('Unknown Error')
      return response.data.success
    } catch (error: unknown) {
      throw new Error('Erro ao redefinir senha!')
    }
  }
}
