import type {
  GetDashboardMySalesBody,
  GetDashboardParams,
  GetSubscriptionsBody,
  ListSellerWithdrawsParams,
} from '@clickmax/payments-sdk'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { paymentsRepository } from '@/repository/payments-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useBuyerPurchasesQuery() {
  return useQuery({
    queryKey: ['get-buyer-purchases'],
    queryFn: paymentsRepository.getBuyerPurchases,
    ...baseQueryOptions,
  })
}

export function useSellerBalanceQuery() {
  return useQuery({
    queryKey: ['get-seller-balance'],
    queryFn: paymentsRepository.getSellerBalance,
    ...baseQueryOptions,
    retry: 3,
  })
}

export function useSellerQuery() {
  return useQuery({
    queryKey: ['get-seller'],
    queryFn: paymentsRepository.getSeller,
    ...baseQueryOptions,
  })
}

export function useShowCardsQuery() {
  return useQuery({
    queryKey: ['show-cards'],
    queryFn: paymentsRepository.getBuyerCards,
    ...baseQueryOptions,
  })
}

export function useGetMCCsQuery() {
  return useQuery({
    queryKey: ['get-mccs'],
    queryFn: () => paymentsRepository.getMCCs(),
    ...baseQueryOptions,
  })
}

export function useGetSellerQuery() {
  return useQuery({
    queryKey: ['get-seller'],
    queryFn: () => paymentsRepository.getSeller(),
    ...baseQueryOptions,
  })
}

export function useGetSalesDashboardQuery({
  range,
  client,
  productId,
  projectId,
  status,
}: GetDashboardParams) {
  return useQuery({
    queryKey: ['get-sale-dashboard', range, client, productId, projectId, status],
    queryFn: () =>
      paymentsRepository.getDashboard({
        range,
        client,
        productId,
        projectId,
        status,
      }),
    ...baseQueryOptions,
  })
}

export function useGetSalesDashboardFiltersQuery() {
  return useQuery({
    queryKey: ['get-sales-dashboard-filters-drawer'],
    queryFn: paymentsRepository.getDashboardFilters,
    ...baseQueryOptions,
  })
}

export function useSellerWithdrawsQuery({ page = 1, perPage = 10 }: ListSellerWithdrawsParams) {
  return useQuery({
    queryKey: ['seller-withdraws', page, perPage],
    queryFn: () => paymentsRepository.listSellerWithdraws({ page, perPage }),
    ...baseQueryOptions,
  })
}

export function useListUserTransactionsQuery() {
  return useQuery({
    queryKey: ['list-user-transactions'],
    queryFn: paymentsRepository.listUserTransactions,
    placeholderData: keepPreviousData,
    ...baseQueryOptions,
  })
}
export function getDashboardMySalesQuery(params: GetDashboardMySalesBody) {
  return useQuery({
    queryKey: ['get-dashboard-my-sales', params],
    queryFn: () => paymentsRepository.getDashboardMySales(params),
    placeholderData: keepPreviousData,
    ...baseQueryOptions,
  })
}

export function useGetUserTransactionsDebtQuery() {
  return useQuery({
    queryKey: ['user-transaction-debt'],
    queryFn: paymentsRepository.getUserTransactionsDebt,
    placeholderData: keepPreviousData,
    ...baseQueryOptions,
  })
}
export function useGetSaleDetailsQuery(id: string) {
  return useQuery({
    queryKey: ['get-sale-details', id],
    queryFn: () => paymentsRepository.getSaleDetails(id),
    ...baseQueryOptions,
  })
}

export function useGetDetailsBuyerSaleQuery(id: string) {
  return useQuery({
    queryKey: ['get-details-buyer-sale', id],
    queryFn: () => paymentsRepository.getDetailsBuyerSale(id),
    ...baseQueryOptions,
  })
}

export function useGetDetailsUtmsSaleQuery(id: string) {
  return useQuery({
    queryKey: ['get-details-utms-sale', id],
    queryFn: () => paymentsRepository.getDetailsUtmsSale(id),
    ...baseQueryOptions,
  })
}

export function useGetSubscriptions(params: GetSubscriptionsBody) {
  return useQuery({
    queryKey: ['get-subscription-list', params],
    queryFn: () => paymentsRepository.getSubscriptions(params),
    placeholderData: keepPreviousData,
    ...baseQueryOptions,
  })
}

export function useShowSubscription({ subscriptionId }: { subscriptionId: string }) {
  return useQuery({
    queryKey: ['show-subscription', subscriptionId],
    queryFn: () => paymentsRepository.getSubscriptionDetails(subscriptionId),
    ...baseQueryOptions,
  })
}

export function useCancelPreview() {
  return useQuery({
    queryKey: ['cancel-preview'],
    queryFn: paymentsRepository.plansSubscriptionPreview,
    ...baseQueryOptions,
  })
}

export function useListCancelOrPauseRequests() {
  return useQuery({
    queryKey: ['list-cancel-or-pause-requests'],
    queryFn: paymentsRepository.plansListCancelOrPauseRequests,
    ...baseQueryOptions,
  })
}

export function useGetUTMs() {
  return useQuery({
    queryKey: ['autocomplete', 'utms'],
    queryFn: paymentsRepository.autocompleteUTMs,
    ...baseQueryOptions,
  })
}

export function useGetProducts() {
  return useQuery({
    queryKey: ['autocomplete', 'products'],
    queryFn: paymentsRepository.autocompleteProducts,
    ...baseQueryOptions,
  })
}

export function useGetProjects() {
  return useQuery({
    queryKey: ['autocomplete', 'projects'],
    queryFn: paymentsRepository.autocompleteProjects,
    ...baseQueryOptions,
  })
}

export function useGetOffers() {
  return useQuery({
    queryKey: ['autocomplete', 'offers'],
    queryFn: paymentsRepository.autocompleteOffers,
    ...baseQueryOptions,
  })
}
