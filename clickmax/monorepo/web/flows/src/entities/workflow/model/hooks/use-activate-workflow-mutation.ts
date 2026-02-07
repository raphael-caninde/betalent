import { useMutation, useQueryClient } from '@tanstack/react-query'
import { workflowRepository } from '../../api/workflow-repository'

export function useActivateWorkflowMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (flowId: string) => workflowRepository.activateFlow(flowId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-workflow'] })
    },
  })
}
