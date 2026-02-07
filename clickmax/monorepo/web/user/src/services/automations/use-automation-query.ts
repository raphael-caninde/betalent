import type { ListFlowsFromMainTemplateAccountParams, ListFlowsParams } from '@clickmax/flows-sdk'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { flowsRepository } from '@/repository/flows-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useListFlowQuery({
  page,
  perPage,
  projectId,
  modes,
  category,
  orderBy,
  orderByMode,
}: ListFlowsParams) {
  return useQuery({
    queryKey: ['get-list-flows', projectId, page, perPage, modes, category, orderBy, orderByMode],
    queryFn: () =>
      flowsRepository.listFlows({
        projectId,
        page,
        perPage,
        modes,
        category,
        orderBy,
        orderByMode,
      }),
    placeholderData: keepPreviousData,
    ...baseQueryOptions,
  })
}

export function useListFlowTemplateQuery({
  page,
  perPage,
  modes,
  category,
  projectId,
  name,
  orderBy,
  orderByMode,
}: ListFlowsFromMainTemplateAccountParams) {
  return useQuery({
    queryKey: [
      'get-list-flows-template',
      projectId,
      page,
      perPage,
      modes,
      category,
      orderBy,
      orderByMode,
      name,
    ],
    queryFn: () =>
      flowsRepository.listFlowsFromMainTemplateAccount({
        projectId,
        page,
        perPage,
        modes,
        category,
        orderBy,
        orderByMode,
        name,
      }),
    placeholderData: keepPreviousData,
    ...baseQueryOptions,
  })
}
