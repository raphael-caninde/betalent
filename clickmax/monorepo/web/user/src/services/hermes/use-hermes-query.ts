import type {
  ListMessagesParams,
  ListPostmarkDomainsParams,
  ListSenderSignaturesParams,
  LoadLastOpenedMessagesByListIdsBody,
  LoadMessageMetricsByListIdsBody,
  LoadMessageMetricsPreviewByLeadIdsBody,
} from '@clickmax/hermes-sdk'
import { useQuery } from '@tanstack/react-query'
import { hermesRepository } from '@/repository/hermes-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useLoadMessageMetricsByListIdsQuery(
  loadMessageMetricsByListIdsBody: LoadMessageMetricsByListIdsBody,
) {
  return useQuery({
    queryKey: ['loadMessageMetricsByListIds'],
    queryFn: () => hermesRepository.loadMessageMetricsByListIds(loadMessageMetricsByListIdsBody),
    ...baseQueryOptions,
  })
}

export function useLoadLastOpenedMessagesByListIdsQuery(
  loadLastOpenedMessagesByListIdsBody: LoadLastOpenedMessagesByListIdsBody,
) {
  return useQuery({
    queryKey: ['loadLastOpenedMessagesByListIds'],
    queryFn: () =>
      hermesRepository.loadLastOpenedMessagesByListIds(loadLastOpenedMessagesByListIdsBody),
    ...baseQueryOptions,
  })
}

export function useLoadMessageMetricsPreviewByLeadIdsQuery(
  loadMessageMetricsPreviewByLeadIdsBody: LoadMessageMetricsPreviewByLeadIdsBody,
) {
  return useQuery({
    queryKey: ['loadMessageMetricsPreviewByLeadIds'],
    queryFn: () =>
      hermesRepository.loadMessageMetricsPreviewByLeadIds(loadMessageMetricsPreviewByLeadIdsBody),
    ...baseQueryOptions,
  })
}

export function useListMessageQuery(params: ListMessagesParams) {
  return useQuery({
    queryKey: ['get-list-message', params],
    queryFn: () => hermesRepository.listMessages(params),
    ...baseQueryOptions,
  })
}

export function useGetMessageEngagementById(messageId: string) {
  return useQuery({
    queryKey: ['get-message-engagement', messageId],
    queryFn: () => hermesRepository.getMessageEngagementById(messageId),
    ...baseQueryOptions,
  })
}

export function useListDomainsQuery(params: ListSenderSignaturesParams) {
  return useQuery({
    queryKey: ['get-list-domains'],
    queryFn: () => hermesRepository.listSenderSignatures(params),
    ...baseQueryOptions,
  })
}

export function useListPostmarkDomainsQuery(params: ListPostmarkDomainsParams) {
  return useQuery({
    queryKey: ['get-list-postmark-domains', params],
    queryFn: () => hermesRepository.listPostmarkDomains(params),
    ...baseQueryOptions,
  })
}

export function useListSenderSignaturesQuery(params: ListSenderSignaturesParams) {
  return useQuery({
    queryKey: ['list-sender-signatures', params],
    queryFn: () => hermesRepository.listSenderSignatures(params),
    ...baseQueryOptions,
  })
}

export function useGetSenderSignatureQuery(signatureId: string) {
  return useQuery({
    queryKey: ['get-sender-signature', signatureId],
    queryFn: () => hermesRepository.getSenderSignatureById(signatureId),
    ...baseQueryOptions,
  })
}

export function useListEmailMetricsQuery() {
  return useQuery({
    queryKey: ['list-email-metrics'],
    queryFn: () => hermesRepository.getEmailMetrics(),
    ...baseQueryOptions,
  })
}

export function useListInstancesQuery() {
  return useQuery({
    queryKey: ['list-instances'],
    queryFn: () => hermesRepository.getAllocatedWhatsAppInstances(),
    ...baseQueryOptions,
  })
}
