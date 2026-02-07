import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { ManagePlanogramsService } from '../../infra/manage-planograms-service'
import type { ManagePlanogramsListParams } from '../models/manage-planograms'

export function useGetListManagePlanograms(params: ComputedRef<ManagePlanogramsListParams>) {
  return useQuery({
    queryKey: ['list-planograms', params],
    queryFn: () => {
      return ManagePlanogramsService.listAdmin(toValue(params))
    }
  })
}
