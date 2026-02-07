import type { OfferCheckout2xxAnyOfOnetwo } from '@clickmax/payments-sdk'
import { paymentsRepository } from '@/shared/api/payments-repository'
import type { ErrorGenerateCheckout } from './generate-checkout'

export async function jobResponse({ jobId }: OfferCheckout2xxAnyOfOnetwo) {
  while (true) {
    const response = await paymentsRepository.getCheckoutStatus(jobId)

    if (response?.result) return response.result
    if (response?.error)
      return {
        message: response.error,
      } as ErrorGenerateCheckout

    await new Promise((resolve) => setTimeout(resolve, 1500))
  }
}
