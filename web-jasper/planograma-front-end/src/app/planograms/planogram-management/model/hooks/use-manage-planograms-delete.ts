import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ManagePlanogramsService } from '../../infra/manage-planograms-service'
export function useManagePlanogramsDelete() {
  const { success: successToast, error: errorToast } = useWebjasperToast()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({
      planogramId,
      tenantId
    }: {
      planogramId: number
      tenantId: number
      storeName: string
    }) => ManagePlanogramsService.delete({ planogramId, tenantId }),
    onSuccess: (_, { storeName }) => {
      successToast(
        `O planograma da loja ${storeName} foi excluído com sucesso!`,
        'Planograma excluído!'
      )
      queryClient.invalidateQueries({ queryKey: ['list-planograms'] })
    },
    onError: () =>
      errorToast(
        `Não foi possível concluir a operação no momento, tente novamente mais tarde...`,
        'Erro ao realizar operação!'
      )
  })
}
