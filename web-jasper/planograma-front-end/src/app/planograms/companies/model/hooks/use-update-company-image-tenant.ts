import { useMutation } from '@tanstack/vue-query'

import { CompanyService } from '../../infra/company-service'

export function useUpdateCompanyImageTenant() {
  const updateCompanyImageTenantMutation = useMutation({
    mutationFn: CompanyService.updateCompanyImageTenant
  })

  return { mutateImage: updateCompanyImageTenantMutation.mutate }
}
