import { useMutation } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { dataCollectionService } from '../../infra/data-collection-service'

export function useSaveCollectProduct() {
  const { success, error } = useWebjasperToast()

  return useMutation({
    mutationKey: ['save-collect-product'],
    mutationFn: dataCollectionService.saveCollectProduct,
    onSuccess: (_, variables) => {
      const productName = variables?.product

      success(
        `O produto ${productName} foi salvo na Lista de Produtos Coletados!`,
        'Produto salvo na lista'
      )
    },
    onError: (err) => {
      error('Erro ao salvar o produto', err.message)
    }
  })
}
