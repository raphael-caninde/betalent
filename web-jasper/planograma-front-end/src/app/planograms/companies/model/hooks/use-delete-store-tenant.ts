import { useMutation } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { StoreService } from '../../infra/store-service'

export function useDeleteStoreTenant() {
  const { success } = useWebjasperToast()
  return useMutation({
    mutationFn: ({ storeId }: { storeId: number; storeName: string }) =>
      StoreService.deleteStoreTenant(storeId),
    onSuccess: (_, { storeName }) => {
      success('Loja excluída!', `A loja ${storeName} foi excluída.`)
    }
  })
}
