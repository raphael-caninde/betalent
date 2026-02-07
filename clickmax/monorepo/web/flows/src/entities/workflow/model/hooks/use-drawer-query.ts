import type { GetFunnels2xxItem } from '@clickmax/flows-sdk'
import { useQuery } from '@tanstack/react-query'
import type { ExtendQueryOptions } from '@/shared/lib/query-client'
import { workflowRepository } from '../../api/workflow-repository'
import { useGetWorkflowQuery } from './use-get-workflow-query'

export function useGetDrawerFunnels(
  projectId?: string,
  options?: ExtendQueryOptions<GetFunnels2xxItem[]>,
) {
  const { data: workflow } = useGetWorkflowQuery()
  const _projectId = projectId || workflow?.projectId
  return useQuery({
    queryKey: ['get-drawer-funnels', _projectId],
    queryFn: () =>
      workflowRepository.getFunnels({
        projectId: _projectId!,
      }),
    ...options,
    enabled: !!_projectId && (options?.enabled ?? true),
  })
}

export function useGetDrawerPages(funnelId: string) {
  return useQuery({
    queryKey: ['get-drawer-pages', funnelId],
    queryFn: () => workflowRepository.getPages({ funnelId }),
    enabled: !!funnelId,
  })
}
