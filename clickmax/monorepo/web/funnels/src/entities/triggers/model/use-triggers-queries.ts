import { useQuery } from '@tanstack/react-query'
import { hermesRepository } from '@/shared/api/hermes-repository'
import { productRepository } from '@/shared/api/product-repository'
import { baseQueryOptions } from '@/shared/api/query-client'

export function useTelegramBotsQuery() {
  return useQuery({
    queryKey: ['telegram-bots'],
    queryFn: () => hermesRepository.getTelegramBots(),
    ...baseQueryOptions,
  })
}

export function useWhatsAppInstancesQuery() {
  return useQuery({
    queryKey: ['whatsapp-instances'],
    queryFn: async () => {
      const [allocated, privateInstances] = await Promise.all([
        hermesRepository.getAllocatedWhatsAppInstances(),
        hermesRepository.listPrivateWhatsAppInstance(),
      ])
      return { allocated, private: privateInstances }
    },
    ...baseQueryOptions,
  })
}

export function useProjectProductsQuery(projectId: string) {
  return useQuery({
    queryKey: ['project-products', projectId],
    queryFn: () => productRepository.getProducts({ projectId }),
    ...baseQueryOptions,
    enabled: !!projectId,
  })
}

export function useTelegramStartChatLinkQuery(botId: string, params?: { leadId?: string }) {
  return useQuery({
    queryKey: ['telegram-start-chat-link', botId, params],
    queryFn: () => hermesRepository.getTelegramStartChatLink(botId, params),
    ...baseQueryOptions,
    enabled: !!botId,
  })
}

export function useWhatsAppInstanceQrCodeQuery(params: {
  type: 'bytes' | 'base64' | 'phone'
  phone?: string
}) {
  return useQuery({
    queryKey: ['whatsapp-qr-code', params],
    queryFn: () => hermesRepository.getWhatsAppInstanceQrCode(params),
    ...baseQueryOptions,
  })
}

export function useMessagesQuery(params?: {
  page?: number
  limit?: number
  type?: string
  status?: string
}) {
  return useQuery({
    queryKey: ['messages', params],
    queryFn: () => hermesRepository.listMessages(params || {}),
    ...baseQueryOptions,
  })
}

export function useMessageByIdQuery(messageId: string) {
  return useQuery({
    queryKey: ['message', messageId],
    queryFn: () => hermesRepository.getMessageById(messageId),
    ...baseQueryOptions,
    enabled: !!messageId,
  })
}

export function useEmailMetricsQuery() {
  return useQuery({
    queryKey: ['email-metrics'],
    queryFn: () => hermesRepository.getEmailMetrics(),
    ...baseQueryOptions,
  })
}

export function useSenderSignaturesQuery(params?: { page?: number; limit?: number }) {
  return useQuery({
    queryKey: ['sender-signatures', params],
    queryFn: () => hermesRepository.listSenderSignatures(params || {}),
    ...baseQueryOptions,
  })
}
