import { useQuery } from '@tanstack/react-query'
import { workflowRepository } from '../api/workflow-repository.js'

export function useListWorkflowsQuery() {
  return useQuery({
    queryKey: ['workflows'],
    queryFn: () => workflowRepository.listFlows({ perPage: 1000 }),
  })
}
