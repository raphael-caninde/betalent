import type {
  CancelSubscriptionBody,
  CreateBuyerCardBody,
  PayDebtBody,
  PlansSubscriptionCancelBody,
  PlansSubscriptionPauseBody,
  SetDefaultBuyerCardBody,
  UpdateSellerBody,
  WithdrawSellerBalanceBody,
} from '@clickmax/payments-sdk'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { gatewayRepository, type TokenizeCardParams } from '@/repository/gateway-repository'
import { paymentsRepository } from '@/repository/payments-repository'
import { baseQueryOptions, queryClient } from '@/shared/api/query-client'

export function useCancelSubscriptionMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['cancel-subscription'],
    mutationFn: ({
      id,
      cancelSubscriptionBody,
    }: {
      id: string
      cancelSubscriptionBody: CancelSubscriptionBody
    }) => paymentsRepository.cancelSubscription(id, cancelSubscriptionBody),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-sale-dashboard-list', 'get-subscription-list', 'show-subscription'],
      })
    },
    ...baseQueryOptions,
  })
}

export function useRefundTransactionMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['refund-transaction'],
    mutationFn: ({ id }: { id: string }) => paymentsRepository.refundTransaction(id, {}),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-dashboard-my-sales'],
      })
    },
    ...baseQueryOptions,
  })
}

export function useShowCardsMutation() {
  return useMutation({
    mutationKey: ['show-cards'],
    mutationFn: () => paymentsRepository.getBuyerCards(),
    ...baseQueryOptions,
  })
}

export function useDefaultCardMutation() {
  return useMutation({
    mutationKey: ['default-card'],
    mutationFn: (payload: SetDefaultBuyerCardBody) =>
      paymentsRepository.setDefaultBuyerCard(payload),
    ...baseQueryOptions,
  })
}

export function useGenerateCardHash() {
  return useMutation({
    mutationKey: ['generate-card-hash'],
    mutationFn: paymentsRepository.generateCardHashInternal,
    ...baseQueryOptions,
  })
}

export function useTokenizeCardMutation() {
  return useMutation({
    mutationKey: ['tokenize-card'],
    mutationFn: (data: TokenizeCardParams) => gatewayRepository.tokenizeCard(data),
    ...baseQueryOptions,
  })
}

export function useCreateCardMutation() {
  return useMutation({
    mutationKey: ['create-card'],
    mutationFn: (payload: CreateBuyerCardBody) => paymentsRepository.createBuyerCard(payload),
    ...baseQueryOptions,
  })
}

export function useDeleteCreditCard() {
  return useMutation({
    mutationKey: ['delete-card'],
    mutationFn: (id: string) => paymentsRepository.deleteBuyerCard(id),
    ...baseQueryOptions,
  })
}

export function useUpdateSellerMutation() {
  return useMutation({
    mutationKey: ['edit-seller'],
    mutationFn: (payload: UpdateSellerBody) => paymentsRepository.updateSeller(payload),
    ...baseQueryOptions,
  })
}

export function useWithdrawSellerBalanceMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ['withdraw-seller-balance'],
    mutationFn: ({ value }: WithdrawSellerBalanceBody) =>
      paymentsRepository.withdrawSellerBalance({ value }),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-sale-dashboard'],
      })
    },
    ...baseQueryOptions,
  })
}

export function usePayDebtMutation() {
  return useMutation({
    mutationKey: ['pay-debt'],
    mutationFn: (payDebtBody: PayDebtBody) => paymentsRepository.payDebt(payDebtBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['user-transaction-debt'],
      })
      void queryClient.invalidateQueries({
        queryKey: ['list-user-transactions'],
      })
    },
  })
}

export function useSubscriptionCancelMutation() {
  return useMutation({
    mutationKey: ['plans-subscription-cancel'],
    mutationFn: (payload: PlansSubscriptionCancelBody) =>
      paymentsRepository.plansSubscriptionCancel(payload),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-profile'],
      })
    },
  })
}

export function useSubscriptionPauseMutation() {
  return useMutation({
    mutationKey: ['plans-subscription-pause'],
    mutationFn: (payload: PlansSubscriptionPauseBody) =>
      paymentsRepository.plansSubscriptionPause(payload),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['get-profile'],
      })
    },
  })
}
