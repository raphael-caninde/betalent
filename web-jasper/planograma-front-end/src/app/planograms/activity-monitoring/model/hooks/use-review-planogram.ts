import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { PlanogramAnalysisService } from '../../infra/planogram-analysis-service'

export function useReviewPlanogram() {
  const queryClient = useQueryClient()
  const { success: successToast } = useWebjasperToast()

  return useMutation({
    mutationFn: PlanogramAnalysisService.review,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['planogram-analysis'] })
      successToast('Planograma foi analisado e envido para revisão')
    }
  })
}
