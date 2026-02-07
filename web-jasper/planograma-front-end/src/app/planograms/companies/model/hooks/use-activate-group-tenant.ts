import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { GroupService } from '../../infra/group-service'

export function useActivateGroupTenant() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ groupId }: { groupId: number; groupName: string }) =>
      GroupService.activateGroupTenant(groupId),
    onSuccess: (_, { groupName }) => {
      queryClient.invalidateQueries({ queryKey: ['groupsTenant'] })
      success(`O perfil de acesso ${groupName} foi ativado.`, 'Perfil de acesso ativado!')
    },
    onError: (err) => {
      error('Erro ao ativar perfil de acesso', err.message)
    }
  })
}
