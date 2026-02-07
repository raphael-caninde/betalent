import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { AgencyService } from '../../infra/agency-service'

export function useAgencyDelete() {
  const { success: successToast, error: errorToast } = useWebjasperToast()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: AgencyService.delete,
    onSuccess: (_, { agencyName }) => {
      successToast(`A agência ${agencyName} foi excluída com sucesso!`, ' Agência desativada!')
      queryClient.invalidateQueries({ queryKey: ['agency-admin'] })
    },
    onError: () =>
      errorToast(
        `Não foi possível concluir a operação no momento, tente novamente mais tarde...`,
        'Erro ao realizar operação!'
      )
  })
}
