import type { PaymentsKyselyDb } from '@clickmax/models/payments'

export class TrackingService {
  constructor(private db: PaymentsKyselyDb) {}

  async createTracking(UTMs: {
    utmSource: string | undefined
    utmMedium: string | undefined
    utmCampaign: string | undefined
    utmTerm: string | undefined
    utmContent: string | undefined
    affiliationHash: string | undefined
    pageId?: string | undefined
  }) {
    if (
      UTMs.utmSource ||
      UTMs.utmMedium ||
      UTMs.utmCampaign ||
      UTMs.utmTerm ||
      UTMs.utmContent ||
      UTMs.affiliationHash ||
      UTMs.pageId
    ) {
      return await this.db
        .insertInto('Trackings')
        .values(UTMs)
        .returning(['Trackings.id'])
        .executeTakeFirstOrThrow()
    }
    return { id: undefined }
  }
}
