import { useQuery } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { CompanyService } from '@/core/infra/service/company-service'

import { useVerifyUserGroup } from './use-verify-user-group'
export function useGetCompanyClient(companyId?: ComputedRef<number | undefined>) {
  const { isTenant } = useVerifyUserGroup()

  return useQuery({
    queryKey: ['company-client', companyId],
    queryFn: () => CompanyService.list(toValue(companyId)),
    enabled: () => {
      return isTenant.value || !!toValue(companyId)
    }
  })
}
