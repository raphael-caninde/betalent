import type { CreateUserBody } from '@clickmax/admin-sdk'
import { useMutation } from '@tanstack/react-query'
import { t } from 'try'
import { adminRepository } from '@/shared/api/admin-repository'

export function useCreateUserMutation() {
  return useMutation({
    mutationFn: async (body: CreateUserBody) => {
      const [ok, error, result] = await t(adminRepository.createUser(body))

      if (!ok) {
        const message = error instanceof Error ? error.message : 'Erro inesperado ao criar usuário.'
        throw new Error(message)
      }

      return result
    },
  })
}
