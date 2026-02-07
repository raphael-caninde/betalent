import { useMutation } from '@tanstack/vue-query'

import { CompanyService } from '../../infra/company-service'
import type { UpdateCompanyImageData } from '../models/company'

export function useUpdateCompanyImage() {
  const updateCompanyImageMutation = useMutation({
    mutationFn: ({
      companyId,
      companyData
    }: {
      companyId: number
      companyData: UpdateCompanyImageData
    }) => CompanyService.updateCompanyImageWebjasper(companyId, companyData)
  })

  return { mutateImage: updateCompanyImageMutation.mutate }
}
