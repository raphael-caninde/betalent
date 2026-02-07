import { useMutation } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { StoreService } from '../../infra/store-service'

export function useDeleteStoreWebJasper() {
  const { success } = useWebjasperToast()
  return useMutation({
    mutationFn: ({
      companyId,
      storeId
    }: {
      companyId: number
      storeId: number
      storeName: string
    }) => StoreService.deleteStoreWebJasper(companyId, storeId),
    onSuccess: (_, { storeName }) => {
      success('Loja excluída!', `A loja ${storeName} foi excluída.`)
    }
  })
}
