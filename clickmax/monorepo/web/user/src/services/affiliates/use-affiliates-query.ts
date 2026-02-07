import type {
  GetCloakersForSelectionBody,
  GetPendingRequestsParams,
  GetProjectAffiliationsBody,
  GetProjectAffiliationsParams,
} from '@clickmax/affiliates-sdk'
import { useQuery } from '@tanstack/react-query'
import { affiliatesRepository } from '@/repository/affiliates-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useMarketplaceDetailsQuery({ id }: { id: string }) {
  return useQuery({
    queryKey: ['marketplace-details', id],
    queryFn: () => affiliatesRepository.getMarketplaceProject(id),
    ...baseQueryOptions,
  })
}

export function usePendingRequestsQuery(params?: GetPendingRequestsParams) {
  return useQuery({
    queryKey: ['pedding-requests', params],
    queryFn: () => affiliatesRepository.getPendingRequests(params),
    ...baseQueryOptions,
  })
}

export function useAffiliatedProductsQuery() {
  return useQuery({
    queryKey: ['affiliated-products'],
    queryFn: () => affiliatesRepository.getAffiliatedProducts(),
    ...baseQueryOptions,
  })
}

export function useProjectAffiliationsQuery(
  getProjectAffiliationsBody: GetProjectAffiliationsBody,
  params?: GetProjectAffiliationsParams,
) {
  return useQuery({
    queryKey: [
      'project-affiliations',
      params,
      getProjectAffiliationsBody.client,
      getProjectAffiliationsBody.selectedProjects,
      getProjectAffiliationsBody.salesAmount,
      getProjectAffiliationsBody.affiliationDate,
    ],
    queryFn: () => affiliatesRepository.getProjectAffiliations(getProjectAffiliationsBody, params),
    ...baseQueryOptions,
  })
}

export function useAffiliateSalesHistoryQuery(id: string, affiliateId: string) {
  return useQuery({
    queryKey: ['project-affiliations'],
    queryFn: () => affiliatesRepository.getAffiliateSalesHistory(id, affiliateId),
    ...baseQueryOptions,
  })
}

export function useGetProjectInfoQuery({ id }: { id: string }) {
  return useQuery({
    queryKey: ['clickmax-hash'],
    queryFn: () => affiliatesRepository.getImportedProjectInfo(id),
    ...baseQueryOptions,
  })
}

export function useGetRankingQuery() {
  return useQuery({
    queryKey: ['clickmax-ranking'],
    queryFn: () => affiliatesRepository.getRanking(),
    ...baseQueryOptions,
  })
}

export function useAffiliationsQuery() {
  return useQuery({
    queryKey: ['get-affiliations'],
    queryFn: () => affiliatesRepository.getAffiliations(),
    ...baseQueryOptions,
  })
}

export function useGetConfigQuery(id: string) {
  return useQuery({
    queryKey: ['get-config', id],
    queryFn: () => affiliatesRepository.getConfig(id),
    ...baseQueryOptions,
  })
}

export function useGetPagesForSelectionQuery(id: string) {
  return useQuery({
    queryKey: ['get-pages-for-selection', id],
    queryFn: () => affiliatesRepository.getPagesForSelection(id),
    ...baseQueryOptions,
  })
}

export function useGetFunnelsForSelectionQuery(id: string) {
  return useQuery({
    queryKey: ['get-funnels-for-selection', id],
    queryFn: () => affiliatesRepository.getFunnelsForSelection(id),
    ...baseQueryOptions,
  })
}

export function useGetCloakersForSelectionQuery(id: string, pageIds: GetCloakersForSelectionBody) {
  return useQuery({
    queryKey: ['get-cloakers-for-selection', id],
    queryFn: () => affiliatesRepository.getCloakersForSelection(id, pageIds),
    ...baseQueryOptions,
  })
}

export function useGetAssetsForSelectionQuery(id: string) {
  return useQuery({
    queryKey: ['get-assets-for-selection', id],
    queryFn: () => affiliatesRepository.getAssetsForSelection(id),
    ...baseQueryOptions,
  })
}
