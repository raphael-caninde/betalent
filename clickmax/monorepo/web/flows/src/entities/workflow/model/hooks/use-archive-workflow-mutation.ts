import { useMutation, useQueryClient } from '@tanstack/react-query'
import { workflowRepository } from '../../api/workflow-repository'

export function useArchiveWorkflowMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (flowId: string) => workflowRepository.archiveFlow(flowId),
    mutationKey: ['archive-workflow'],
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-workflow'] })
    },
  })
}
