import { NotificationSchema } from '@clickmax/api-events'
import { tp } from '@clickmax/api-utils'
import { ClickmaxMobileSessionPrefix, MobileInfoSchema } from '@clickmax/auth'
import { Type } from '@sinclair/typebox'
import { Expo } from 'expo-server-sdk'
import { NINETY_DAYS_IN_MILLIS, setUserSession } from '../util/session.js'
import { KeyMobileInfoSchema } from './models.js'

export const mobileRoutes = tp(async (scope) => {
  scope.get(
    '/mobile/auth/qrcode',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Mobile'],
        operationId: 'generateMobileQRCode',
        response: { '2xx': Type.String() },
      },
    },
    async function (req) {
      return this.services.mobileService.generateMobileQRCode(req.session.user.id)
    },
  )

  scope.post(
    '/mobile/auth/login',
    {
      schema: {
        tags: ['Mobile'],
        operationId: 'loginMobileQRCode',
        body: Type.Composite([Type.Object({ qrcode: Type.String() }), MobileInfoSchema]),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      if (req.body.pushToken && !Expo.isExpoPushToken(req.body.pushToken)) {
        throw this.httpErrors.badRequest('Invalid Expo push token')
      }

      const { password, token, code, ...user } =
        await this.services.mobileService.loginMobileQRCode(req.body.qrcode, req.log)

      await setUserSession(req.session, user, true, {
        deviceId: req.body.deviceId,
        deviceKind: req.body.deviceKind,
        deviceName: req.body.deviceName,
        pushToken: req.body.pushToken,
      })

      // Add session to user's mobile sessions set with same TTL
      const mobileSessionsKey = ClickmaxMobileSessionPrefix + user.id
      await this.redis.sadd(mobileSessionsKey, req.session.sessionId)
      await this.redis.expire(mobileSessionsKey, Math.floor(NINETY_DAYS_IN_MILLIS / 1000))

      // Set set-cookie header and user session
      await this.clickmaxDb
        .insertInto('api.UserSessions')
        .values({
          userId: user.id,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          loginAt: new Date(),
        })
        .execute()

      return true
    },
  )

  scope.get(
    '/mobile/sessions',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Mobile'],
        operationId: 'listMobileSessions',
        response: { '2xx': Type.Array(KeyMobileInfoSchema) },
      },
    },
    async function (req) {
      return this.services.mobileService.listMobileSessions(req.session.user.id, req.log)
    },
  )

  scope.delete(
    '/mobile/sessions/:sessionId',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Mobile'],
        operationId: 'disconnectMobileSession',
        params: Type.Object({
          sessionId: Type.String({
            description: 'Use `self` to self disconnect.',
            default: 'self',
          }),
        }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      if (req.params.sessionId === 'self') {
        await req.session.destroy()
        return true
      }

      return this.services.mobileService.disconnectMobileSession(
        req.session.user.id,
        req.params.sessionId,
        req.log,
      )
    },
  )

  scope.put(
    '/mobile/sessions',
    {
      onRequest: scope.authorizeMobile,
      schema: {
        tags: ['Mobile'],
        operationId: 'updateSelfMobileSession',
        body: Type.Partial(MobileInfoSchema),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      if (!req.session.mobile) {
        throw this.httpErrors.badRequest('No mobile session found')
      }

      if (req.body.pushToken && !Expo.isExpoPushToken(req.body.pushToken)) {
        throw this.httpErrors.badRequest('Invalid Expo push token')
      }

      req.session.mobile = Object.assign(req.session.mobile, req.body)
      await req.session.save()

      return true
    },
  )

  scope.post(
    '/mobile/notify',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Mobile'],
        operationId: 'simulateNotification',
        body: Type.Array(NotificationSchema),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      await this.dispatcher.dispatch(
        'user.mobile.notify.v1',
        { id: req.session.user.id, notifications: req.body },
        { logger: req.log, mode: 'realtime' },
      )

      return true
    },
  )
})
