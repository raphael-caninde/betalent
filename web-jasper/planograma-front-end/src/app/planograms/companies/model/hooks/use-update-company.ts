import { useMutation } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { CompanyService } from '../../infra/company-service'
import type { CompanyUpdateData } from '../models/company'

export function useUpdateCompany() {
  const { success, error } = useWebjasperToast()

  const updateCompanyMutation = useMutation({
    mutationFn: ({
      companyId,
      companyData
    }: {
      companyId: number
      companyData: CompanyUpdateData
    }) => CompanyService.updateCompanyWebjasper(companyId, companyData),
    onSuccess: () => {
      success('As informações da empresa foram editadas e salvas com sucesso.', 'Edições salvas!')
    },
    onError: (err) => {
      error('Erro ao atualizar empresa', err.message)
    }
  })

  return { mutate: updateCompanyMutation.mutate }
}
