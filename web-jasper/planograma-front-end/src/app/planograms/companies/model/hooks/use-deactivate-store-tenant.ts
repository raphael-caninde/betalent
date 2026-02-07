import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { StoreService } from '../../infra/store-service'

export function useDeactivateStoreTenant() {
  const { success, error } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ storeId: storeId }: { storeId: number }) =>
      StoreService.deactivateStoreTenant(storeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storesTenant'] })
      success(`A loja foi inativada com sucesso.`, 'Loja inativada!')
    },
    onError: (err) => {
      error('Erro ao desativar loja', err.message)
    }
  })
}
