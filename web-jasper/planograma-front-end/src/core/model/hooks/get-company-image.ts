import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { CompanyImagePublic } from '../../infra/service/company-image-public'

export function useGetCompanyImagePublic(tenantId: ComputedRef<number | undefined>) {
  return useQuery({
    queryKey: ['company-image', tenantId],
    queryFn: () => CompanyImagePublic.getImage(toValue(tenantId)!),
    enabled: () => {
      return toValue(tenantId) !== undefined
    }
  })
}
