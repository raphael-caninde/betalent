import type { FlowsWithStepsSchema } from '@clickmax/flows-sdk'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import { baseQueryOptions } from '@/shared/lib/query-client'
import { workflowRepository } from '../../api/workflow-repository'
import { useLocalWorkflow } from '../local-workflow'

export const getWorkflowQueryOptions = (id: string, isShared = false) => ({
  queryKey: ['get-workflow', id, isShared],
  queryFn: () =>
    isShared
      ? workflowRepository.getSharedFlow({ flowId: id })
      : workflowRepository.getFlowById(id),
  enabled: !!id,
  ...baseQueryOptions,
})

export function useGetWorkflowQuery(id?: string, isShared?: boolean) {
  const { snapshot } = useLocalWorkflow()
  const { mode } = useFlowInteractivity()
  return useQuery(getWorkflowQueryOptions(id || snapshot.id, isShared ?? mode === 'shared'))
}

export function useGetWorkflowQueryData(id?: string) {
  const { snapshot } = useLocalWorkflow()
  const { mode } = useFlowInteractivity()

  const queryClient = useQueryClient()
  const { queryKey } = getWorkflowQueryOptions(id || snapshot.id, mode === 'shared')

  const workflow = queryClient.getQueryData<FlowsWithStepsSchema>(queryKey)

  return workflow
}
