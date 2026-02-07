import { useMutation } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { CompanyService } from '../../infra/company-service'

export function useDeleteCompany() {
  const { success } = useWebjasperToast()
  return useMutation({
    mutationFn: ({ companyId }: { companyId: number; companyName: string }) =>
      CompanyService.deleteCompany(companyId),
    onSuccess: (_, { companyName }) => {
      success('Empresa excluída!', `A empresa ${companyName} foi excluída.`)
    }
  })
}
