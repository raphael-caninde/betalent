import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { pagesRepository } from '@/repository/pages-repository'
import { baseQueryOptions } from '@/shared/api/query-client'
import type {
  GetPageFiltersRequest,
  ListPageRequest,
  listTemplatesV2Request,
  ShowPageRequest,
} from './pages-contract'

export function usePageListQuery({
  column,
  funnelId,
  order,
  page,
  perPage,
  projectSlug,
  type,
}: ListPageRequest) {
  return useQuery({
    queryKey: ['get-list-pages', column, funnelId, order, page, perPage, projectSlug, type],
    queryFn: () =>
      pagesRepository.listAll({
        column,
        funnelId,
        order,
        page,
        perPage,
        projectSlug,
        type,
      }),
    placeholderData: keepPreviousData,
    ...baseQueryOptions,
  })
}

export function usePageFiltersQuery({
  projectSlug,
  onlyTemplates,
  includeTemplate,
}: GetPageFiltersRequest) {
  return useQuery({
    queryKey: ['get-page-filters', projectSlug, onlyTemplates, includeTemplate],
    queryFn: () =>
      pagesRepository.getPageFilters({
        projectSlug,
        onlyTemplates,
        includeTemplate,
      }),
    ...baseQueryOptions,
  })
}

export function useShowPageQuery({ projectSlug, pageSlug }: ShowPageRequest) {
  return useQuery({
    queryKey: ['show-page', pageSlug, projectSlug],
    queryFn: () =>
      pagesRepository.show({
        projectSlug,
        pageSlug,
      }),
    ...baseQueryOptions,
  })
}

export function useShowPageInfoQuery({ pageId }: { pageId: string }) {
  return useQuery({
    queryKey: ['show-page-info', pageId],
    queryFn: () => pagesRepository.showInfo({ pageId }),
    ...baseQueryOptions,
  })
}

export function useListOnlyTemplatesQuery() {
  return useQuery({
    queryKey: ['list-only-templates'],
    queryFn: () => pagesRepository.listOnlyTemplates(),
    ...baseQueryOptions,
  })
}

export function useListTemplatesV2Query(payload: listTemplatesV2Request) {
  return useQuery({
    queryKey: [
      'list-templates-v2',
      payload.page,
      payload.perPage,
      payload?.category,
      payload?.column,
      payload?.order,
      payload?.tags,
      payload?.isMainPackPage,
      payload?.type,
      payload?.packName,
    ],
    queryFn: () => pagesRepository.listTemplatesV2(payload),
    ...baseQueryOptions,
  })
}

export function useShowTemplatePackQuery(payload: { packName: string; perPage: number }) {
  return useQuery({
    queryKey: ['list-templates-v2'],
    queryFn: () => pagesRepository.showTemplatePack(payload),
    ...baseQueryOptions,
  })
}
