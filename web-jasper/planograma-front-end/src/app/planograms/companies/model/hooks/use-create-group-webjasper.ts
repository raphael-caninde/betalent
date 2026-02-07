import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { GroupService } from '../../infra/group-service'
import type { CompanyCreateGroupData } from '../models/group'

export function useCreateGroupWebJasper() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      companyId,
      groupData
    }: {
      companyId: number
      groupData: CompanyCreateGroupData
    }) => GroupService.createGroupWebJasper(companyId, groupData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groupsWebJasper'] })
      success('Perfil de acesso cadastrado!', 'A perfil de acesso foi cadastrado com sucesso.')
    },
    onError: (err) => {
      error('Erro ao cadastrar perfil de acesso', err.message)
    }
  })
}
