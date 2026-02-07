import { useMutation } from '@tanstack/react-query'
import { hermesRepository } from '@/shared/api/hermes-repository'

export function useGetWhatsAppQrCodeMutation() {
  return useMutation({
    mutationFn: hermesRepository.getWhatsAppInstanceQrCode,
    onError() {},
  })
}
