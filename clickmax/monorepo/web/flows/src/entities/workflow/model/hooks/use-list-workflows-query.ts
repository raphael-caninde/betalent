import { useQuery } from '@tanstack/react-query'
import { baseQueryOptions } from '@/shared/lib/query-client'
import { workflowRepository } from '../../api/workflow-repository'
import { useLocalWorkflow } from '../local-workflow'

export const listWorkflowsQueryOptions = (id: string, page: number, perPage: number) => ({
  queryKey: ['list-workflow', id, page, perPage],
  queryFn: () => workflowRepository.listFlows({ page, perPage }),
  enabled: !!id,
  ...baseQueryOptions,
})

export function useListWorkflowsQuery(id: string, page: number, perPage: number) {
  const { snapshot } = useLocalWorkflow()
  return useQuery(listWorkflowsQueryOptions(id || snapshot.id, page, perPage))
}
