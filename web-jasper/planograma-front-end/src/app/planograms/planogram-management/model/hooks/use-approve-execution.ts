import { useMutation, useQueryClient } from '@tanstack/vue-query'

import { useWebjasperToast } from '@/core/infra/helpers/toast'

import { ExecutionService } from '../../infra/execution-service'

export function useApproveExecution() {
  const { success: successToast } = useWebjasperToast()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ExecutionService.approve,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/planogram/execution'] })
      successToast('Planograma aprovado com sucesso.')
    }
  })
}
