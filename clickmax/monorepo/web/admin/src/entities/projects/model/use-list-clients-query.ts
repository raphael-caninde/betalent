import type {
  GetClientActivities2xx,
  GetClientActivitiesParams,
  GetClientDetails2xx,
  GetClients2xx,
  GetClientsParams,
} from '@clickmax/admin-sdk'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { adminRepository } from '@/shared/api/admin-repository'

export function useListClientsQuery({
  page = 1,
  perPage = 10,
  searchTerm,
  column,
  order,
  makesSales,
  capturesLeads,
  hasOwnDomain,
  createsPages,
  sendsMessages,
  minRevenue,
  maxRevenue,
  minContacts,
  maxContacts,
  minEngagement,
  maxEngagement,
  subscribersSince,
  accessedAfter,
  statusFilter,
}: GetClientsParams) {
  return useQuery<GetClients2xx>({
    queryKey: [
      'list-Clients',
      page,
      perPage,
      searchTerm,
      column,
      order,
      makesSales,
      capturesLeads,
      hasOwnDomain,
      createsPages,
      sendsMessages,
      minRevenue,
      maxRevenue,
      minContacts,
      maxContacts,
      minEngagement,
      maxEngagement,
      subscribersSince,
      accessedAfter,
      statusFilter,
    ],
    queryFn: () =>
      adminRepository.getClients({
        page,
        perPage,
        searchTerm,
        column,
        order,
        makesSales,
        capturesLeads,
        hasOwnDomain,
        createsPages,
        sendsMessages,
        minRevenue,
        maxRevenue,
        minContacts,
        maxContacts,
        minEngagement,
        maxEngagement,
        subscribersSince,
        accessedAfter,
        statusFilter,
      }),
    placeholderData: keepPreviousData,
  })
}

export function useClientDetailsQuery({ clientId }: { clientId: string }) {
  return useQuery<GetClientDetails2xx>({
    queryKey: ['client-details', clientId],
    queryFn: () => adminRepository.getClientDetails(clientId),
    placeholderData: keepPreviousData,
  })
}

export function useClientActivitiesQuery(
  { clientId }: { clientId: string },
  { page, limit }: GetClientActivitiesParams,
) {
  return useQuery<GetClientActivities2xx>({
    queryKey: ['client-activities', clientId, page, limit],
    queryFn: () => adminRepository.getClientActivities(clientId, { page, limit }),
    placeholderData: keepPreviousData,
  })
}
