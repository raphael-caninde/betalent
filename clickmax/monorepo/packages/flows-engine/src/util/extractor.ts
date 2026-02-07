import type { UpdateFieldSchema } from '@clickmax/flows-elements'
import { JobError } from './error.js'
import { phoneToE164 } from './phone.js'
import { assertType } from './types.js'

const REGEX_CAPTURE_EMAIL = /([^@ \t\r\n]+@[^@ \t\r\n]+\.[^@ \t\r\n]+)/

export function sanitizeReply(
  reply: string,
  field: UpdateFieldSchema,
): { valid: false } | { valid: true; data: any } {
  reply = reply.trim()

  switch (field) {
    case 'custom':
      return { valid: true, data: reply }

    case 'name':
      return { valid: true, data: reply }

    case 'email': {
      const match = REGEX_CAPTURE_EMAIL.exec(reply)

      if (!match) {
        return { valid: false }
      }

      return { valid: true, data: match[0] }
    }

    case 'telephone': {
      const parsed = phoneToE164(reply)

      if (!parsed) {
        return { valid: false }
      }

      return { valid: true, data: parsed }
    }

    default:
      assertType<typeof field, never>(true)
      throw new JobError('Unknown field type', { field })
  }
}
