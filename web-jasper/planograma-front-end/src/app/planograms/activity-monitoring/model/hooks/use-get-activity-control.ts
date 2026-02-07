import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { ActivityControlService } from '../../infra/activity-control-service'
import type { ActivityControlParams } from '../models/activity-control'

export function useGetActivityControl(params: ComputedRef<ActivityControlParams>) {
  return useQuery({
    queryKey: ['activity-control', params],
    queryFn: () => ActivityControlService.list(toValue(params))
  })
}
