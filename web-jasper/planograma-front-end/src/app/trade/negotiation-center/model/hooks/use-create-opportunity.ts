import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { OpportunyService } from '../../infra/opportuny-service'
import type { OpportunityCreate } from '../models/opportuny'

export function useCreateOpportunity() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (opportunity: OpportunityCreate) => OpportunyService.createOpportunity(opportunity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities'] })
      success('Oportunidade cadastrada!', 'A oportunidade foi cadastrada com sucesso.')
    },
    onError: (err) => {
      error('Erro ao cadastrar oportunidade', err.message)
    }
  })
}
