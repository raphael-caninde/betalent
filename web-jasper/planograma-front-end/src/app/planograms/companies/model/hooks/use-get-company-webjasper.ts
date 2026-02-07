import { useQuery } from '@tanstack/vue-query'
import type { ComputedRef } from 'vue'

import { CompanyService } from '../../infra/company-service'

export function useGetCompanyWebjasper(companyId: number, enabled: ComputedRef<boolean>) {
  return useQuery({
    queryKey: ['company', companyId],
    queryFn: () => CompanyService.getCompanyWebJasper(companyId),
    enabled: () => {
      return enabled?.value
    }
  })
}
