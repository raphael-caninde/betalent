import { useMutation, useQueryClient } from '@tanstack/react-query'
import { workflowRepository } from '../../api/workflow-repository'

export function useCloseWorkflowMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (flowId: string) => workflowRepository.closeFlow(flowId),
    mutationKey: ['close-workflow'],
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-workflow'] })
    },
  })
}
