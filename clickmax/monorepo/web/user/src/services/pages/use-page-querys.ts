import { useQuery } from '@tanstack/react-query'
import { pageRepository } from '@/repository/page-repository'
import { baseQueryOptions } from '@/shared/api/query-client'
export interface ListTemplatesV2Payload {
  page?: number
  perPage?: number
  order?: 'ASC' | 'DESC'
  column?: string
  packName?: string
  isMainPackPage?: boolean
  isTemplate?: boolean
  type?: string[]
  category?: string[]
  tags?: string[]
  projectId?: string
}

export function useShowPageQuery({ pageId }: { pageId: string }) {
  return useQuery({
    queryKey: ['show-page-domain', pageId],
    queryFn: () => pageRepository.show({ pageId }),
    ...baseQueryOptions,
  })
}

export function useListOnlyTemplatesQuery({ projectId }: { projectId?: string }) {
  return useQuery({
    queryKey: ['list-only-templates'],
    queryFn: () => pageRepository.listOnlyTemplates({ projectId }),
    ...baseQueryOptions,
  })
}

export function useListTemplatesV2Query(payload: ListTemplatesV2Payload) {
  return useQuery({
    queryKey: ['list-templates-v2', payload],
    queryFn: () => pageRepository.listTemplatesV2(payload),
    ...baseQueryOptions,
  })
}
