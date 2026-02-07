import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { StoreService } from '../../infra/store-service'

export function useActivateStoreTenant() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ storeId: storeId }: { storeId: number }) =>
      StoreService.activateStoreTenant(storeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storesTenant'] })
      success(`A loja foi ativada com sucesso.`, 'Loja ativada!')
    },
    onError: (err) => {
      error('Erro ao ativar loja', err.message)
    }
  })
}
