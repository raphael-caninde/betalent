import { useQuery } from '@tanstack/vue-query'
import type { ComputedRef } from 'vue'

import { SupportService } from '../../infra/support-service'

export function useGetSupports(enabled: ComputedRef<boolean>) {
  return useQuery({
    queryKey: ['support'],
    queryFn: () => SupportService.getSupports(),
    enabled: () => {
      return enabled?.value
    }
  })
}
