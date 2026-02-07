import { useQuery } from '@tanstack/react-query'
import { baseQueryOptions } from '@/shared/api/query-client'
import { pageRepository } from '../api/page-repository.js'
import type { ListFilteredTemplateParams } from './template-contracts.js'

export function useListTemplatesQuery(params?: { isTemplate?: boolean }) {
  return useQuery({
    queryKey: ['list-templates', params],
    queryFn: () => pageRepository.listTemplates(params || {}),
    ...baseQueryOptions,
  })
}

export function useListFilteredTemplatesQuery(params: ListFilteredTemplateParams) {
  return useQuery({
    queryKey: ['list-templates-v2', params],
    queryFn: () => pageRepository.listFilteredTemplates(params),
    ...baseQueryOptions,
  })
}
