import { useMutation } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { IdentityService } from '../../infra/identity-service'

export function useUpdatePassword() {
  const { success, error } = useWebjasperToast()
  return useMutation({
    mutationFn: IdentityService.updatePassword,
    onSuccess: () => {
      success(
        'Sua senha foi redefinida e seus próximos acessos serão feitos com ela.',
        'Senha redefinida com sucesso!'
      )
    },
    onError: () => {
      error('Erro ao redefinir a senha!')
    }
  })
}
