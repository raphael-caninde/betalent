import type { MobileInfoSchema } from '@clickmax/auth'
import type { UsersSchema } from '@clickmax/models/api'
import type { FastifySessionObject } from '@fastify/session'
import type { Static } from '@sinclair/typebox'

export const NINETY_DAYS_IN_MILLIS = 1000 * 60 * 60 * 24 * 90 // 90 days in milliseconds

export async function setUserSession(
  session: FastifySessionObject,
  user: Omit<Static<typeof UsersSchema>, 'password' | 'token' | 'code'>,
  remember?: boolean,
  mobile?: MobileInfoSchema,
) {
  session.user = user

  if (mobile) {
    session.mobile = mobile
  }

  if (remember) {
    session.cookie.maxAge = NINETY_DAYS_IN_MILLIS
  }

  // Save mobile info to redis
  await session.save()
}
