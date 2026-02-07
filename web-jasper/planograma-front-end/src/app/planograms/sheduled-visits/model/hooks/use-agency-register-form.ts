import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { AgencyService } from '../../infra/agency-service'

export function useAgencyRegisterForm() {
  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: AgencyService.register,
    onSuccess: (_, { name }) => {
      successToast(`A agência ${name} foi cadastrada com sucesso`)
      queryClient.invalidateQueries({ queryKey: ['agency-admin'] })
    }
  })
}
