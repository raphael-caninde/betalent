import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { GroupService } from '../../infra/group-service'

export function useDeactivateGroupWebJasper() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      companyId,
      groupId
    }: {
      companyId: number
      groupId: number
      groupName: string
    }) => GroupService.deactivateGroupWebJasper(companyId, groupId),
    onSuccess: (_, { groupName }) => {
      queryClient.invalidateQueries({ queryKey: ['groupsWebJasper'] })
      success(`O perfil de acesso ${groupName} foi desativado.`, 'Perfil de acesso desativado!')
    },
    onError: (err) => {
      error('Erro ao desativar perfil de acesso', err.message)
    }
  })
}
