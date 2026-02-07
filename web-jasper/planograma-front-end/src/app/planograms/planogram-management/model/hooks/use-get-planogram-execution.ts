import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, type Ref, toValue } from 'vue'

import { ExecutionService } from '../../infra/execution-service'
import type { ExecutionQueryParams } from '../models/execution'

export function useGetPlanogramExecution(
  params: ComputedRef<ExecutionQueryParams>,
  enabled?: Ref<boolean>
) {
  return useQuery({
    queryKey: ['/planogram/execution', params],
    queryFn: () => ExecutionService.list(toValue(params)),
    enabled: () => {
      return enabled?.value ?? true
    }
  })
}
