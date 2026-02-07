import { useMutation } from '@tanstack/react-query'
import { t } from 'try'
import { temisRepository } from '@/shared/api/temis-repository'
import type { LoginCredentials } from './model'

export function useAdminLogin() {
  return useMutation({
    mutationFn: async (credentials: LoginCredentials) => {
      const [ok, error] = await t(temisRepository.loginAdmin(credentials))

      if (!ok) {
        const message = error instanceof Error ? error.message : 'Erro inesperado ao fazer login.'
        throw new Error(message)
      }

      window.location.href = import.meta.env.VITE_USER_BASE_URL
    },
  })
}
