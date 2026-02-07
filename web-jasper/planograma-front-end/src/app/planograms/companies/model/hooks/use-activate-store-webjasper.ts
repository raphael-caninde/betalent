import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { StoreService } from '../../infra/store-service'

export function useActivateStoreWebJasper() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ companyId, storeId }: { companyId: number; storeId: number }) =>
      StoreService.activateStoreWebJasper(companyId, storeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storesWebJasper'] })
      success(`A loja foi ativada com sucesso.`, 'Loja ativada!')
    },
    onError: (err) => {
      error('Erro ao ativar loja', err.message)
    }
  })
}
