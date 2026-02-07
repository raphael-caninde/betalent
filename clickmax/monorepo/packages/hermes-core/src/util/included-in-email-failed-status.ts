import type { EmailFailedStatus } from '@clickmax/models/hermes'
import { EmailFailedStatuses } from '../providers/email/models.js'

export function setEmailFailedStatus(status: string): EmailFailedStatus {
  return EmailFailedStatuses.includes(status as EmailFailedStatus)
    ? (status as EmailFailedStatus)
    : 'Unknown'
}
