import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, type Ref, toValue } from 'vue'

import { HistoryPlanogramService } from '../../infra/history-planogram-service'
import type { HistoryPlanogramQueryParams } from '../models/history-planogram'

export function useGetHistoryPlanogram(
  params: ComputedRef<HistoryPlanogramQueryParams>,
  enabled?: Ref<boolean>
) {
  return useQuery({
    queryKey: ['history-planogram', params],
    queryFn: () => HistoryPlanogramService.list(toValue(params)),
    enabled: () => {
      return enabled?.value ?? true
    }
  })
}
