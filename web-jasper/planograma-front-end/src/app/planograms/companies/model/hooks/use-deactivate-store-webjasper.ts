import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { StoreService } from '../../infra/store-service'

export function useDeactivateStoreWebJasper() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ companyId, storeId }: { companyId: number; storeId: number }) =>
      StoreService.deactivateStoreWebJasper(companyId, storeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storesWebJasper'] })
      success(`A loja foi inativada com sucesso.`, 'Loja inativada!')
    },
    onError: (err) => {
      error('Erro ao desativar loja', err.message)
    }
  })
}
