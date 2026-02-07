import { useQuery } from '@tanstack/vue-query'
import type { ComputedRef } from 'vue'

import { CompanyService } from '../../infra/company-service'

export function useGetCompanyTenant(enabled: ComputedRef<boolean>) {
  return useQuery({
    queryKey: ['company'],
    queryFn: CompanyService.getCompanyTenant,
    enabled: () => {
      return enabled?.value
    }
  })
}
