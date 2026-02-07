import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'
import type { NotificationSchema } from '@clickmax/api-events'
import { ClickmaxMobileSessionPrefix, ClickmaxSessionPrefix } from '@clickmax/auth'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import { HttpError, httpErrors } from '@fastify/sensible'
import { Expo, type ExpoPushMessage } from 'expo-server-sdk'
import type { FastifyBaseLogger, Session } from 'fastify'
import type { Redis } from 'ioredis'
import { t } from 'try'
import { Env } from '../util/environment.js'
import { redisStream } from '../util/redis.js'
import type { KeyMobileInfoSchema } from './models.js'

// AES block size in bytes
const IV_LENGTH = 16

export class MobileService {
  constructor(
    private readonly db: ClickmaxKyselyDb,
    private readonly redis: Redis,
    private readonly expo = new Expo({ useFcmV1: true }),
  ) {}

  async generateMobileQRCode(ownerId: string) {
    const iv = randomBytes(IV_LENGTH)
    const cipher = createCipheriv(
      'aes-256-cbc',
      Buffer.from(Env.CLICKMAX_TEMIS_MOBILE_ENCRYPTION_TOKEN),
      iv,
    )

    // Generates a random encrypted token that includes the current timestamp, ownerId, and a random string
    // The token format is: iv:encryptedData
    const ts = new Date()
    const random = randomBytes(9).toString('base64')
    const encrypted =
      cipher.update(`${ts.getTime()}\0${ownerId}\0${random}`, 'utf8', 'base64') +
      cipher.final('base64')

    const token = `${iv.toString('base64')}:${encrypted}`

    await this.db
      .updateTable('api.Users')
      .set('mobileToken', token)
      .set('updatedAt', ts)
      .where('id', '=', ownerId)
      .execute()

    return token
  }

  async loginMobileQRCode(token: string, log: FastifyBaseLogger | null) {
    try {
      const match = token.match(/^([A-Za-z0-9+/=]+):([A-Za-z0-9+/=]+)$/)

      if (!match) {
        throw httpErrors.unauthorized()
      }

      const iv = Buffer.from(match[1]!, 'base64')

      if (iv.length !== IV_LENGTH) {
        throw httpErrors.unauthorized()
      }

      const decipher = createDecipheriv(
        'aes-256-cbc',
        Buffer.from(Env.CLICKMAX_TEMIS_MOBILE_ENCRYPTION_TOKEN),
        iv,
      )
      const encryptedToken = match[2]!

      const [timestampStr, userUuid, randomValue] = (
        decipher.update(encryptedToken, 'base64', 'utf8') + decipher.final('utf8')
      ).split('\0')

      if (!timestampStr || !userUuid || !randomValue) {
        throw httpErrors.unauthorized()
      }

      const date = new Date(+timestampStr)

      // Check if the token is older than 1 hour
      if (Date.now() - date.getTime() > 60 * 60 * 1000) {
        throw httpErrors.unauthorized('QR code token is expired')
      }

      // Invalidate the token after use
      return this.db
        .updateTable('api.Users')
        .returningAll()
        .where('id', '=', userUuid)
        .where('mobileToken', '=', token)
        .set('mobileToken', null)
        .executeTakeFirstOrThrow(() => httpErrors.unauthorized())
    } catch (error) {
      if (error instanceof HttpError) {
        throw error
      }

      log?.error(error, 'Failed to decrypt mobile QR code token')
      throw httpErrors.badRequest('Invalid QR code token format')
    }
  }

  async listMobileSessions(
    ownerId: string,
    log: FastifyBaseLogger | null,
  ): Promise<KeyMobileInfoSchema[]> {
    const sessions: KeyMobileInfoSchema[] = []

    // Get session IDs from user's mobile sessions set
    const mobileSessionsKey = ClickmaxMobileSessionPrefix + ownerId
    const [sessionIdsOk, sessionIdsError, sessionIds] = await t(
      this.redis.smembers(mobileSessionsKey),
    )

    if (!sessionIdsOk) {
      log?.error(sessionIdsError)
      return sessions
    }

    if (sessionIds.length === 0) {
      return sessions
    }

    // Fetch session data for each session ID
    const [sessionDataOk, sessionDataError, sessionData] = await t(
      this.redis.mget(...sessionIds.map((id) => `${ClickmaxSessionPrefix}${id}`)),
    )

    if (!sessionDataOk) {
      log?.error(sessionDataError)
      return sessions
    }

    for (let i = 0; i < sessionIds.length; i++) {
      const sessionJson = sessionData[i]
      if (!sessionJson) {
        // Session expired or deleted, remove from set
        const [removeOk] = await t(this.redis.srem(mobileSessionsKey, sessionIds[i]!))
        if (!removeOk) {
          log?.error(`Failed to remove expired session ${sessionIds[i]} from set`)
        }
        continue
      }

      const [parseOk, parseError, session] = t<Session>(JSON.parse(sessionJson))
      if (!parseOk) {
        log?.error(parseError, `Failed to parse session ${sessionIds[i]}`)
        // Remove broken session from set
        const [removeOk] = await t(this.redis.srem(mobileSessionsKey, sessionIds[i]!))
        if (!removeOk) {
          log?.error(`Failed to remove broken session ${sessionIds[i]} from set`)
        }
        continue
      }

      // Verify session still belongs to user and has mobile data
      if (session?.user?.id === ownerId && session.mobile) {
        sessions.push({ id: sessionIds[i]!, ...session.mobile })
      } else {
        // Invalid session, remove from set
        const [removeOk] = await t(this.redis.srem(mobileSessionsKey, sessionIds[i]!))
        if (!removeOk) {
          log?.error(`Failed to remove invalid session ${sessionIds[i]} from set`)
        }
      }
    }

    return sessions
  }

  async disconnectMobileSession(
    ownerId: string,
    sessionId: string,
    log: FastifyBaseLogger | null,
  ): Promise<boolean> {
    const key = `${ClickmaxSessionPrefix}${sessionId}`
    const session = await this.redis.get(key)

    if (!session) {
      return false
    }

    const [isValid, , parsedSession] = t<Session>(JSON.parse(session))

    if (!isValid) {
      log?.error({ session }, 'Failed to parse session data')
      return false
    }

    // from other user
    if (parsedSession?.user?.id !== ownerId) {
      return false
    }

    // Remove session from Redis
    await this.redis.del(key)

    // Remove session from user's mobile sessions set
    const mobileSessionsKey = ClickmaxMobileSessionPrefix + ownerId
    await this.redis.srem(mobileSessionsKey, sessionId)

    return true
  }

  async notifyUser(
    ownerId: string,
    notifications: NotificationSchema[],
    log: FastifyBaseLogger | null,
  ) {
    const messages: ExpoPushMessage[] = []

    for await (const { value } of redisStream<Session>(this.redis, ClickmaxSessionPrefix, log)) {
      if (
        value?.user?.id !== ownerId ||
        !value.mobile ||
        !Expo.isExpoPushToken(value.mobile.pushToken!)
      ) {
        continue
      }

      for (const notification of notifications) {
        messages.push({
          to: value.mobile.pushToken!,
          ...notification,
        })
      }
    }

    if (messages.length === 0) {
      return
    }

    for (const chunk of this.expo.chunkPushNotifications(messages)) {
      const [ok, error, tokens] = await t(this.expo.sendPushNotificationsAsync(chunk))

      if (!ok) {
        log?.error(error, 'Failed to send push notifications')
        continue
      }

      for (const token of tokens) {
        if (token.status === 'error') {
          log?.error(token, 'Failed to send push notification')
        }
      }
    }

    // TODO: Handle push notification receipts
  }
}
