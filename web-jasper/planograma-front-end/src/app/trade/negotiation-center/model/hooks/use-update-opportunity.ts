import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { OpportunyService } from '../../infra/opportuny-service'
import type { OpportunityUpdate } from '../models/opportuny'

export function useUpdateOpportunity() {
  const queryClient = useQueryClient()
  const { success, error } = useWebjasperToast()

  const updateOpportunityMutation = useMutation({
    mutationFn: ({ id, opportunityData }: { id: number; opportunityData: OpportunityUpdate }) =>
      OpportunyService.updateOpportunity(id, opportunityData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities'] })
      success('Oportunidade atualizada!', 'A oportunidade foi atualizada com sucesso.')
    },
    onError: (err) => {
      error('Erro ao atualizar oportunidade', err.message)
    }
  })

  return { mutate: updateOpportunityMutation.mutate }
}
