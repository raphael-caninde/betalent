import type {
  CreateMessageSchema,
  CreateSenderSignatureSchema,
  GetWhatsAppInstanceQrCodeParams,
  LoadLastOpenedMessagesByListIdsBody,
  LoadMessageMetricsPreviewByListIdsBody,
  RegisterDomainSchema,
  UpsertMessageContentSchema,
} from '@clickmax/hermes-sdk'
import { useMutation } from '@tanstack/react-query'
import { hermesRepository } from '@/repository/hermes-repository'
import { baseQueryOptions, queryClient } from '@/shared/api/query-client'

export function useRegisterDomainMutation() {
  return useMutation({
    mutationKey: ['register-domain'],
    mutationFn: (payload: RegisterDomainSchema) => hermesRepository.registerDomain(payload),
    ...baseQueryOptions,
  })
}

export function useGetDnsDomainValuesMutation() {
  return useMutation({
    mutationKey: ['dns-domain-values'],
    mutationFn: (domainId: string) => hermesRepository.getDnsDomainValues(domainId),
    ...baseQueryOptions,
  })
}

export function useGetPostmarkDomainByIdMutation() {
  return useMutation({
    mutationKey: ['get-postmark-domaiin'],
    mutationFn: ({ domainId }: { domainId: string }) =>
      hermesRepository.getPostmarkDomainById(domainId),
    ...baseQueryOptions,
  })
}

export function useUnregisterDomainMutation() {
  return useMutation({
    mutationKey: ['get-postmark-domaiin'],
    mutationFn: ({ domainId }: { domainId: string }) => hermesRepository.unregisterDomain(domainId),
    ...baseQueryOptions,
  })
}

export function useLoadMessageMetricsByListIdsMutation() {
  return useMutation({
    mutationKey: ['load-message-metrics-by-list-ids'],
    mutationFn: (params: LoadMessageMetricsPreviewByListIdsBody) =>
      hermesRepository.loadMessageMetricsByListIds(params),
    ...baseQueryOptions,
  })
}

export function useLoadLastOpenedMessagesByListIdsMutation() {
  return useMutation({
    mutationKey: ['load-last-opened-messages-by-list-ids'],
    mutationFn: (params: LoadLastOpenedMessagesByListIdsBody) =>
      hermesRepository.loadLastOpenedMessagesByListIds(params),
    ...baseQueryOptions,
  })
}

export function useLoadMessageMetricsPreviewByListIdsMutation() {
  return useMutation({
    mutationKey: ['load-message-metrics-preview-by-list-ids'],
    mutationFn: (params: LoadMessageMetricsPreviewByListIdsBody) =>
      hermesRepository.loadMessageMetricsPreviewByListIds(params),
    ...baseQueryOptions,
  })
}

export function useCreateMessageMutation() {
  return useMutation({
    mutationKey: ['create-message'],
    mutationFn: (params: CreateMessageSchema) => hermesRepository.createMessage(params),
    ...baseQueryOptions,
  })
}

interface EditMessageProps {
  messageId: string
  editMessageSchema: UpsertMessageContentSchema
}

export function useEditMessageMutation() {
  return useMutation({
    mutationKey: ['edit-message'],
    mutationFn: (params: EditMessageProps) =>
      hermesRepository.upsertMessageContents(params.messageId, params.editMessageSchema),
    ...baseQueryOptions,
  })
}

export function useListInstancesMutation() {
  return useMutation({
    mutationKey: ['list-instances'],
    mutationFn: () => hermesRepository.getAllocatedWhatsAppInstances(),
    ...baseQueryOptions,
  })
}

export function useWhatsappInstanceQRCodeMutation() {
  return useMutation({
    mutationKey: ['get-whatsapp-instance-qr-code'],
    mutationFn: (params: GetWhatsAppInstanceQrCodeParams) =>
      hermesRepository.getWhatsAppInstanceQrCode(params),
    ...baseQueryOptions,
  })
}

export function useGetMessageIdMutation() {
  return useMutation({
    mutationKey: ['get-message-id'],
    mutationFn: (params: string) => hermesRepository.getMessageById(params),
    ...baseQueryOptions,
  })
}

export function useCreateSignatureMutation() {
  return useMutation({
    mutationKey: ['create-message'],
    mutationFn: (params: CreateSenderSignatureSchema) =>
      hermesRepository.createSenderSignature(params),
    ...baseQueryOptions,
  })
}

export function useDeleteSenderSignatureMutation() {
  return useMutation({
    mutationKey: ['delete-sender-signature'],
    mutationFn: (signatureId: string) => hermesRepository.deleteSenderSignature(signatureId),
    ...baseQueryOptions,
  })
}

export function useDeleteMessageMutation() {
  return useMutation({
    mutationKey: ['delete-message'],
    mutationFn: (messageId: string) => hermesRepository.deleteMessage(messageId),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['get-list-message'] })
    },
  })
}
