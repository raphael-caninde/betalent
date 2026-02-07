import type { ImportSharedFlowsResponseSchema } from '@clickmax/flows-sdk'
import { useQueryClient } from '@tanstack/react-query'
import { workflowRepository } from '@/entities/workflow/api/workflow-repository'

export const getSharedFlowEntitiesQueryOptions = (flowId?: string) => ({
  enabled: !!flowId,
  queryKey: ['shared-flow-entities', flowId],
  queryFn: () => (flowId ? workflowRepository.loadSharedFlowInformation({ flowId }) : undefined),
})

export function useSharedFlowEntitiesQueryData(flowId?: string) {
  const queryClient = useQueryClient()

  const { queryKey } = getSharedFlowEntitiesQueryOptions(flowId)

  return queryClient.getQueryData<ImportSharedFlowsResponseSchema>(queryKey)
}
