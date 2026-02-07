import { tp } from '@clickmax/api-utils'
import { EmailSchema } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import { setUserSession } from '../util/session.js'
import {
  ChangePasswordSchema,
  GetProfileResponseSchema,
  LoginSchema,
  ResetPasswordSchema,
  VerifyCodeSchema,
  VerifyTokenSchema,
} from './models.js'

export const authRoutes = tp(async (scope) => {
  scope.addSchema(GetProfileResponseSchema)
  scope.addSchema(VerifyCodeSchema)
  scope.addSchema(VerifyTokenSchema)
  scope.addSchema(ChangePasswordSchema)
  scope.addSchema(ResetPasswordSchema)

  scope.post(
    '/auth/login',
    {
      schema: {
        tags: ['Auth'],
        operationId: 'login',
        body: LoginSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      const user = await this.services.authService.login(
        req.body,
        req.ip,
        req.headers['user-agent'],
      )

      await setUserSession(req.session, user, req.body.remember)

      return true
    },
  )

  scope.delete(
    '/auth/logout',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Auth'],
        operationId: 'logout',
        response: { '2xx': Type.Boolean() },
      },
    },
    async (req) => {
      await req.session.destroy()
      return true
    },
  )

  scope.get(
    '/auth/profile',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Auth'],
        operationId: 'getProfile',
        response: { '2xx': GetProfileResponseSchema },
      },
    },
    async function (req) {
      return this.services.authService.getProfile(req.session.user.id)
    },
  )

  scope.post(
    '/send-redefinition',
    {
      schema: {
        tags: ['Users'],
        operationId: 'sendRedefinitionPassword',
        body: Type.Object({ email: EmailSchema }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.services.authService.sendRedefinitionPassword(req.body.email, req.log)
    },
  )

  scope.post(
    '/verify-code',
    {
      schema: {
        tags: ['Users'],
        operationId: 'verifyCode',
        body: VerifyCodeSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      await this.services.authService.verifyCode(req.body)
      return true
    },
  )

  scope.post(
    '/verify-token',
    {
      schema: {
        tags: ['Users'],
        operationId: 'verifyToken',
        body: VerifyTokenSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      await this.services.authService.verifyToken(req.body)
      return true
    },
  )

  scope.put(
    '/change-password',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Users'],
        operationId: 'changePassword',
        body: ChangePasswordSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.services.authService.changePassword(req.session.user.id, req.body)
    },
  )

  scope.post(
    '/reset-password',
    {
      schema: {
        tags: ['Users'],
        operationId: 'resetPassword',
        body: ResetPasswordSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.services.authService.resetPassword(req.body)
    },
  )

  scope.post(
    '/auth/login/admin',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        tags: ['Admin'],
        operationId: 'loginAdmin',
        body: Type.Object({ email: EmailSchema }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      const { user } = await this.services.authService.loginAdmin(req.body.email)

      await setUserSession(req.session, user)

      return true
    },
  )
})
