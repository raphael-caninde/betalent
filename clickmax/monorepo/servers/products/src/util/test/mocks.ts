import { createStorageS3 } from '@clickmax/storage'
import { afterAll } from 'vitest'
import type { GetOfferRules } from '../../offers/models.js'
import { Env } from '../environment.js'

const { storage, cfClient, s3Client } = createStorageS3(Env)

export const s3 = storage

afterAll(() => {
  cfClient.destroy()
  s3Client.destroy()
})

export const incompleteReason = (offer: GetOfferRules): string[] => {
  const reasons: string[] = []

  if (!offer.description) {
    reasons.push('description')
  }

  if (!offer.externalUrl) {
    if (!offer.supportEmail) {
      reasons.push('supportEmail')
    }

    if (
      ['community', 'course'].includes(offer.type) &&
      !offer.deliverables.find((d) => d.category === 'membership')
    ) {
      reasons.push('membershipData')
    }

    if (
      ['ebook', 'physical', 'other', 'software', 'mentorship'].includes(offer.type) &&
      !offer.deliverables.length
    ) {
      reasons.push('deliverables')
    }
  }

  return reasons
}
