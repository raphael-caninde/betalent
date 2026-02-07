import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { GroupService } from '../../infra/group-service'

export function useDeactivateGroupTenant() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ groupId }: { groupId: number; groupName: string }) =>
      GroupService.deactivateGroupTenant(groupId),
    onSuccess: (_, { groupName }) => {
      queryClient.invalidateQueries({ queryKey: ['groupsTenant'] })
      success(`O perfil de acesso ${groupName} foi desativado.`, 'Perfil de acesso desativado!')
    },
    onError: (err) => {
      error('Erro ao desativar perfil de acesso', err.message)
    }
  })
}
