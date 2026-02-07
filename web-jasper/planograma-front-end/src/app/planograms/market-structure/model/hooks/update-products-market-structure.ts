import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { MarketStructureService } from '../../infra/market-structure-service'

export function useUpdateMarketStructureProducts() {
  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: MarketStructureService.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['market-structure'] })
      successToast('A listagem foi salva com sucesso.', 'Listagem salva!')
    }
  })
}
