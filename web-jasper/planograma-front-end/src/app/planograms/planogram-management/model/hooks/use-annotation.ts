import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ExecutionService } from '../../infra/execution-service'

export function useAnnotation() {
  const queryClient = useQueryClient()
  const { success: successToast } = useWebjasperToast()

  return useMutation({
    mutationFn: ExecutionService.observation,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/planogram/execution'] })
      successToast('Observação atualizada com sucesso.')
    }
  })
}
