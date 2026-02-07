import type {
  FlowsWithStepsSchema,
  ImportSharedFlowBody,
  ImportSharedFlowParams,
} from '@clickmax/flows-sdk'
import { useMutation } from '@tanstack/react-query'
import { workflowRepository } from '../../api/workflow-repository'

export interface ImportSharedFlowMutationBody extends ImportSharedFlowBody {
  projectSlug: string
}

export const getImportFlowMutationOptions = (params: ImportSharedFlowParams) => ({
  mutationKey: ['import-shared-flow', params],
  mutationFn: ({ projectSlug: _, ...body }: ImportSharedFlowMutationBody) =>
    workflowRepository.importSharedFlow(body, params),
  onSuccess: (
    { id }: FlowsWithStepsSchema,
    { projectSlug, projectId }: ImportSharedFlowMutationBody,
  ) =>
    window.top?.postMessage(
      { event: 'cm-workflow-builder/import', automationId: id, projectSlug, projectId },
      '*',
    ),
})

export function useImportFlowMutation(params: ImportSharedFlowParams) {
  return useMutation(getImportFlowMutationOptions(params))
}
