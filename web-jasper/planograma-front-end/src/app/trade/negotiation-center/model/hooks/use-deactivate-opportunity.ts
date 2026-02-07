import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { OpportunyService } from '../../infra/opportuny-service'

export function useDeactivateOpportunity() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => OpportunyService.deactivateOpportunity(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities'] })
      success(`A oportunidade foi desativada.`, 'Oportunidade desativada!')
    },
    onError: (err) => {
      error('Erro ao desativar oportunidade', err.message)
    }
  })
}
