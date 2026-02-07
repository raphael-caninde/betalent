import { useQuery } from '@tanstack/react-query'
import { workflowRepository } from '../api/workflow-repository.js'

export function useGetWorkflowQuery(id?: string) {
  return useQuery({
    queryKey: ['get-workflow', id],
    queryFn: () => workflowRepository.getFlowById(id!),
    enabled: !!id,
  })
}
