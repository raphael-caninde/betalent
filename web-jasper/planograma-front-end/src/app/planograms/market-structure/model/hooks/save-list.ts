import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { MarketStructureService } from '../../infra/market-structure-service'

export function useSaveList() {
  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: MarketStructureService.saveList,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['generate-market-structure'] })
      successToast('A listagem foi salva com sucesso.', 'Listagem salva!')
    }
  })
}
