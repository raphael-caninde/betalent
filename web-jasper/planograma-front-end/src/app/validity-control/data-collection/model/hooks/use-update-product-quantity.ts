import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { dataCollectionService } from '../../infra/data-collection-service'

export function useUpdateProductQuantity() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['update-product-quantity'],
    mutationFn: dataCollectionService.updateProductQuantity,
    onSuccess: () => {
      success(`A quantidade do produto foi editada com sucesso!`, 'Quantidade editada com sucesso!')
      queryClient.invalidateQueries({ queryKey: ['product-management-validity'] })
    },
    onError: (err) => {
      error('Erro ao editar a quantidade do produto', err.message)
    }
  })
}
