import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { OpportunyService } from '../../infra/opportuny-service'
import type { UpdateOpportunityImage } from '../models/opportuny'

export function useUpdateOpportunityImage() {
  const queryClient = useQueryClient()
  const { success, error } = useWebjasperToast()

  const updateOpportunityImageMutation = useMutation({
    mutationFn: (opportunity: UpdateOpportunityImage) =>
      OpportunyService.updateOpportunityImage(opportunity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['opportunities'] })
      success(
        'Imagem da oportunidade foi atualizada!',
        'A imagem da oportunidade foi atualizada com sucesso.'
      )
    },
    onError: (err) => {
      error('Erro ao atualizar imagem da oportunidade', err.message)
    }
  })

  return { mutateImage: updateOpportunityImageMutation.mutate }
}
