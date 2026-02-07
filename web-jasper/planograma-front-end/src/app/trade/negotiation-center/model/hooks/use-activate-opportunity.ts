import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { OpportunyService } from '../../infra/opportuny-service'

export function useActivateOpportunity() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => OpportunyService.activateOpportunity(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities'] })
      success(`A oportunidade foi ativada.`, 'Oportunidade ativada!')
    },
    onError: (err) => {
      error('Erro ao ativar oportunidade', err.message)
    }
  })
}
