import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ManagePlanogramsService } from '../../infra/manage-planograms-service'

export function useManagePlanogramsChangeStatus() {
  const { success: successToast, error: errorToast } = useWebjasperToast()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ManagePlanogramsService.changeStatus,
    onSuccess: (_, { active, storeName }) => {
      const toastMessage =
        active === 1
          ? {
              message: `O planograma da  loja ${storeName}, foi ativada com sucesso!`,
              detail: 'Planograma ativada!'
            }
          : {
              message: `O planograma da  loja ${storeName}, foi desativada com sucesso!`,
              detail: 'Planograma desativada!'
            }
      successToast(toastMessage.message, toastMessage.detail)
      queryClient.invalidateQueries({ queryKey: ['list-planograms'] })
    },
    onError: () =>
      errorToast(
        `Não foi possível concluir a operação no momento, tente novamente mais tarde...`,
        'Erro ao realizar operação!'
      )
  })
}
