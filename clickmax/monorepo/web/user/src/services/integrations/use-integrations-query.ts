import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { integrationsRepository } from '@/repository/integrations-repository'
import { baseQueryOptions } from '@/shared/api/query-client'
import type {
  IntegrationsListAllRequest,
  IntegrationsShowRequest,
  IntegrationsViewWebhooksFiltersRequest,
} from './integrations-contract'

export function useIntegrationsListAllQuery(payload: IntegrationsListAllRequest) {
  return useQuery({
    queryKey: ['get-integrations-list-all', payload.page],
    queryFn: () => integrationsRepository.listAll(payload),
    ...baseQueryOptions,
  })
}

export function useIntegrationsShowQuery(payload: IntegrationsShowRequest) {
  return useQuery({
    queryKey: [
      'get-integrations-show',
      payload.page,
      payload.perPage,
      payload.column,
      payload.order,
      payload.status,
      payload.type,
      payload.integrationId,
    ],
    queryFn: () => integrationsRepository.show(payload),
    placeholderData: keepPreviousData,
    ...baseQueryOptions,
  })
}

export function useIntegrationsWebhooksFilters(payload: IntegrationsViewWebhooksFiltersRequest) {
  return useQuery({
    queryKey: ['get-integrations-webhooks-filters', payload.type, payload.integrationId],
    queryFn: () => integrationsRepository.getViewWebhooksFilters(payload),
    ...baseQueryOptions,
  })
}
