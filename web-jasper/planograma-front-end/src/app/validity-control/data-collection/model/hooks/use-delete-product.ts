import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { dataCollectionService } from '../../infra/data-collection-service'

export function useDeleteProduct() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['delete-product'],
    mutationFn: dataCollectionService.deleteProduct,
    onSuccess: () => {
      success(`O produto foi excluído com sucesso!`, 'Produto excluído!')
      queryClient.invalidateQueries({ queryKey: ['product-management-validity'] })
    },
    onError: (err) => {
      error('Erro ao salvar o produto', err.message)
    }
  })
}
