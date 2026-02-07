import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { UserProfileService } from '../../infra/user-profile-service'

export function useUpdateUserProfile() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-user-profile'],
    mutationFn: UserProfileService.updateUserProfile,
    onSuccess: () => {
      success('Suas edições do perfil foram salvas.', 'Edições salvas com sucesso!')
      queryClient.invalidateQueries({ queryKey: ['list-user-profile-tenant'] })
    },
    onError: (err) => {
      error('Erro ao atualizar usuário', err.message)
    }
  })
}
