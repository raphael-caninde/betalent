import { useMutation } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { MarketStructureService } from '../../infra/market-structure-service'

export function useRequestAI() {
  const { success: successToast } = useWebjasperToast()

  return useMutation({
    mutationFn: MarketStructureService.requestAI,
    onSuccess: () => {
      successToast('Solicitação realizada com sucesso!')
    }
  })
}
