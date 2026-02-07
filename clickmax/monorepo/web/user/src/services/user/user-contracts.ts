import type { z } from 'zod'
import type UserSchema from '@/schemas/user'

export type SubscriptionChange = {
  id: string
  ownerId: string
  subscriptionId: string
  type: 'Pause' | 'Cancel'
  status: 'pending' | 'waitingTillExpiration' | 'paused' | 'failed' | 'canceled'
  reason: string | null
  scheduledExpirationDate: Date | null
  canceledAt: Date | null
  failedAt: Date | null
  pausedAt: Date | null
  errorMessage: string | null
  createdAt: Date
  updatedAt: Date
}[]

export type updateProfileRequest = {
  id: string
  data: Partial<
    z.infer<typeof UserSchema.profile> & {
      configs: {
        startbet?: {
          affiliateCode?: string
        }
        [key: string]: unknown
      }
    }
  >
}
