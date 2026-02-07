import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { OpportunyService } from '../../infra/opportuny-service'

export function useDeleteOpportunity() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => OpportunyService.deleteOpportunity(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities'] })
      success('Oportunidade excluída!', `A oportunidade foi excluída.`)
    },
    onError: (err) => {
      error('Erro ao excluir oportunidade', err.message)
    }
  })
}
