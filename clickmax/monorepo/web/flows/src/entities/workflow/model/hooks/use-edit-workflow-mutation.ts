import type { EditFlowBody } from '@clickmax/flows-sdk'
import { useMutation } from '@tanstack/react-query'
import { workflowRepository } from '../../api/workflow-repository'

export function useEditWorkflowMutation() {
  return useMutation({
    mutationFn: ({ flowId, body }: { flowId: string; body: EditFlowBody }) =>
      workflowRepository.editFlow(flowId, body),
  })
}
