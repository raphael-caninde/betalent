import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { AgencyService } from '../../infra/agency-service'

export function useAgencyChangeStatus() {
  const { success: successToast, error: errorToast } = useWebjasperToast()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: AgencyService.changeStatus,
    onSuccess: (_, { isActive, agencyName }) => {
      const toastMessage = isActive
        ? {
            message: `A agência ${agencyName}, foi ativada com sucesso!`,
            detail: 'Agencia ativada!'
          }
        : {
            message: `A agência ${agencyName}, foi desativada com sucesso!`,
            detail: 'Agencia desativada!'
          }

      successToast(toastMessage.message, toastMessage.detail)
      queryClient.invalidateQueries({ queryKey: ['agency-admin'] })
    },
    onError: () =>
      errorToast(
        `Não foi possível concluir a operação no momento, tente novamente mais tarde...`,
        'Erro ao realizar operação!'
      )
  })
}
