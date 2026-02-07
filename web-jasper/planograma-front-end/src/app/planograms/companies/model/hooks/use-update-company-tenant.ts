import { useMutation } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { CompanyService } from '../../infra/company-service'

export function useUpdateCompanyTenant() {
  const { success, error } = useWebjasperToast()

  const updateCompanyTenantMutation = useMutation({
    mutationFn: CompanyService.updateCompanyTenant,
    onSuccess: () => {
      success('As informações da empresa foram editadas e salvas com sucesso.', 'Edições salvas!')
    },
    onError: (err) => {
      error('Erro ao atualizar empresa', err.message)
    }
  })

  return { mutate: updateCompanyTenantMutation.mutate }
}
