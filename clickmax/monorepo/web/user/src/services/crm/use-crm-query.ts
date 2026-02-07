import type {
  CountLeadsInListByFilterParams,
  GetFlowsOverviewParams,
  GetFunnelAnalyticsParams,
  GetFunnelsOverviewParams,
  GetListsParams,
  GetMostAccessedSalesPagesParams,
  ListLeadsBody,
  ListRecentActivitiesByOwnerParams,
  ListTagsFilterParams,
  ListTopSellingProductsParams,
} from '@clickmax/crm-sdk'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { crmRepository } from '@/repository/crm-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useListLeadsQuery(listLeadsBody: ListLeadsBody) {
  return useQuery({
    queryKey: ['list-leads', listLeadsBody],
    queryFn: () => crmRepository.listLeads(listLeadsBody),
    ...baseQueryOptions,
    placeholderData: keepPreviousData,
  })
}

export function useGetFirstKanbanSettingsQuery() {
  return useQuery({
    queryKey: ['get-first-kanban-settings'],
    queryFn: crmRepository.getFirstKanbanSettings,
    ...baseQueryOptions,
  })
}

export function useListTagsQuery() {
  return useQuery({
    queryKey: ['list-tags'],
    queryFn: crmRepository.listTags,
    ...baseQueryOptions,
    placeholderData: keepPreviousData,
  })
}

export function useListTagsFilterQuery(params: ListTagsFilterParams) {
  return useQuery({
    queryKey: ['list-tags', params],
    queryFn: () => crmRepository.listTagsFilter(params),
    ...baseQueryOptions,
    placeholderData: keepPreviousData,
  })
}

export function useGetListsQuery(params: GetListsParams) {
  return useQuery({
    queryKey: ['list-lists', params],
    queryFn: () => crmRepository.getLists(params),
    ...baseQueryOptions,
    placeholderData: keepPreviousData,
  })
}

export function useGetListAutocompletesQuery() {
  return useQuery({
    queryKey: ['list-autocompletes'],
    queryFn: crmRepository.getListAutocompletes,
    ...baseQueryOptions,
  })
}

export function useGetListByIdQuery(listId: string) {
  return useQuery({
    queryKey: ['list-by-id', listId],
    queryFn: () => crmRepository.getListById(listId),
    ...baseQueryOptions,
  })
}

export function useCountLeadsInListByFilterQuery(filter?: CountLeadsInListByFilterParams) {
  return useQuery({
    queryKey: ['count-leads-in-list-by-filter', filter],
    queryFn: () => crmRepository.countLeadsInListByFilter(filter),
    ...baseQueryOptions,
  })
}

export function useGetUtmMetricsByOwner(options = {}) {
  return useQuery({
    queryKey: ['get-utm-metrics'],
    queryFn: () => crmRepository.getUtmMetricsByOwner(),
    ...baseQueryOptions,
    ...options,
  })
}

export function useGetUtmMetricsByListIdQuery(listId: string) {
  return useQuery({
    queryKey: ['get-utm-metrics-by-list-id', listId],
    queryFn: () => crmRepository.getUtmMetricsByListId({ listId }),
    enabled: !!listId,
    ...baseQueryOptions,
  })
}

export function useListLeadActivitiesByLeadIdQuery(leadId: string) {
  return useQuery({
    queryKey: ['list-lead-activities-by-lead-id'],
    queryFn: () => crmRepository.listLeadActivitiesByLeadId(leadId),
    ...baseQueryOptions,
  })
}

export function useGetFunnelAnalytics(params: GetFunnelAnalyticsParams) {
  return useQuery({
    queryKey: ['get-funnel-analytics', params],
    queryFn: () => crmRepository.getFunnelAnalytics(params),
    ...baseQueryOptions,
    placeholderData: keepPreviousData,
  })
}

export function useGetFunnelsOverview(params: GetFunnelsOverviewParams) {
  return useQuery({
    queryKey: ['get-funnel-overview', params],
    queryFn: () => crmRepository.getFunnelsOverview(params),
    ...baseQueryOptions,
    placeholderData: keepPreviousData,
  })
}

export function useListRecentActivitiesByOwnerQuery(params?: ListRecentActivitiesByOwnerParams) {
  return useQuery({
    queryKey: ['list-recent-activities-by-owner', params],
    queryFn: () => crmRepository.listRecentActivitiesByOwner(params),
    ...baseQueryOptions,
  })
}

export function useListTopSellingProductsQuery(params?: ListTopSellingProductsParams) {
  return useQuery({
    queryKey: ['list-top-selling-products', params],
    queryFn: () => crmRepository.listTopSellingProducts(params),
    ...baseQueryOptions,
  })
}

export function useGetFlowsOverviewQuery(params: GetFlowsOverviewParams) {
  return useQuery({
    queryKey: ['get-flows-overview', params],
    queryFn: () => crmRepository.getFlowsOverview(params),
    ...baseQueryOptions,
  })
}

export function useGetLeadsDashboardQuery() {
  return useQuery({
    queryKey: ['get-leads-dashboard'],
    queryFn: () => crmRepository.getLeadsDashboardData(),
    ...baseQueryOptions,
  })
}

export function useGetMostAccessedSalesPagesQuery(params: GetMostAccessedSalesPagesParams) {
  return useQuery({
    queryKey: ['use-get-most-accessed-sales-pages', params],
    queryFn: () => crmRepository.getMostAccessedSalesPages(params),
    ...baseQueryOptions,
  })
}

export function useGetLeadByIdQuery(leadId: string) {
  return useQuery({
    queryKey: ['get-lead-by-id', leadId],
    queryFn: () => crmRepository.getLeadById(leadId),
    enabled: !!leadId,
    ...baseQueryOptions,
  })
}

export function useGetLeadProductsByIdQuery(leadId: string) {
  return useQuery({
    queryKey: ['get-lead-products-by-id'],
    queryFn: () => crmRepository.getLeadPaymentsById(leadId),
    ...baseQueryOptions,
  })
}

export function useGetLeadActivitiesByIdQuery(leadId: string) {
  return useQuery({
    queryKey: ['get-lead-products-by-id', leadId],
    queryFn: () => crmRepository.listLeadActivitiesWithEntitiesByLeadId(leadId),
    ...baseQueryOptions,
  })
}
