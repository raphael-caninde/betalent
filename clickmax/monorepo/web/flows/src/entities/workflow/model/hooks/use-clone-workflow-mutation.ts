import { useMutation } from '@tanstack/react-query'
import { workflowRepository } from '../../api/workflow-repository'

export function useCloneWorkflowMutation() {
  return useMutation({
    mutationFn: (flowId: string) => workflowRepository.cloneFlow(flowId),
    mutationKey: ['clone-workflow'],
    onSuccess: (workflow) =>
      window.top?.postMessage(
        { event: 'cm-workflow-builder/clone', automationId: workflow.id },
        '*',
      ),
  })
}
