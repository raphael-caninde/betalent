import { useQuery } from '@tanstack/vue-query'
import type { ComputedRef } from 'vue'
import { toValue } from 'vue'

import { PlanogramAnalysisService } from '../../infra/planogram-analysis-service'
import type { PlanogramAnalysisParams } from '../models/planogram-analysis'

export function useGetPlanogramAnalysis(params: ComputedRef<PlanogramAnalysisParams>) {
  return useQuery({
    queryKey: ['planogram-analysis', params],
    queryFn: () => PlanogramAnalysisService.list(toValue(params)),
    enabled: () => {
      const verify = !!params.value.companyId || !!params.value.storeId || !!params.value.supportId

      return verify
    }
  })
}
