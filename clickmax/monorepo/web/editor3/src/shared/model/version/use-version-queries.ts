import { useQuery } from '@tanstack/react-query'

import { baseQueryOptions } from '@/shared/api/query-client'
import type {
  ContentVersionListPayload,
  ContentVersionShowPayload,
} from '../../api/editor-repository'
import { editorRepository } from '../../api/editor-repository'

export function useVersionListQuery({ pageId }: ContentVersionListPayload) {
  return useQuery({
    queryKey: ['version-list', pageId],
    queryFn: () => editorRepository.listContentVersions({ pageId }),
    ...baseQueryOptions,
  })
}

export function useVersionShowQuery({ contentId }: ContentVersionShowPayload) {
  return useQuery({
    queryKey: ['version-show', contentId],
    queryFn: () => editorRepository.getContentVersion(contentId),
    ...baseQueryOptions,
  })
}
