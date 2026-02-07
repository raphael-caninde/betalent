import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { GroupService } from '../../infra/group-service'

export function useActivateGroupWebJasper() {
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
    }) => GroupService.activateGroupWebJasper(companyId, groupId),
    onSuccess: (_, { groupName }) => {
      queryClient.invalidateQueries({ queryKey: ['groupsWebJasper'] })
      success(`O perfil de acesso ${groupName} foi ativado.`, 'Perfil de acesso ativado!')
    },
    onError: (err) => {
      error('Erro ao ativar perfil de acesso', err.message)
    }
  })
}
