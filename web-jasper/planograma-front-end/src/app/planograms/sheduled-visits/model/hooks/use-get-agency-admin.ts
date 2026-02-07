import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { AgencyService } from '../../infra/agency-service'
import type { AgencyParams } from '../models/agency-register'

export function useGetAgencyAdmin(params: ComputedRef<AgencyParams>) {
  return useQuery({
    queryKey: ['agency-admin', params],
    queryFn: () => AgencyService.listAdmin(toValue(params))
  })
}
