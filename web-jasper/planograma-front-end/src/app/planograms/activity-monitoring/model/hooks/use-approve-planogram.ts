import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { PlanogramAnalysisService } from '../../infra/planogram-analysis-service'

export function useApprovePlanogram() {
  const queryClient = useQueryClient()
  const { success: successToast } = useWebjasperToast()
  return useMutation({
    mutationFn: PlanogramAnalysisService.approve,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['planogram-analysis'] })
      successToast('Planograma foi analisado e aprovado')
    }
  })
}
