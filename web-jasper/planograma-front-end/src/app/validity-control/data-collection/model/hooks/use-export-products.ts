import { useMutation } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { dataCollectionService } from '../../infra/data-collection-service'

export function useExportProducts() {
  const { success, error } = useWebjasperToast()

  return useMutation({
    mutationKey: ['save-collect-product'],
    mutationFn: dataCollectionService.exportProducts,
    onSuccess: () => {
      success(
        `A lista de produtos foi enviada para o comercial!`,
        'Lista enviada para o comercial!'
      )
    },
    onError: (err) => {
      error('Erro ao salvar o produto', err.message)
    }
  })
}
