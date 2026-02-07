import type { SessionService } from '@module/identity/core/service/session-service.js'
import type { IdentityPluginInstance } from '@module/identity/infra/http/identity-plugin.js'
import { DateSchema, EmailSchema, PasswordSchema, Uuid } from '@shared/core/schema/schemas.js'
import { Gender } from '@shared/database/types.js'
import { Type } from '@sinclair/typebox'

export class SessionController {
  constructor(
    scope: IdentityPluginInstance,
    private readonly service: SessionService,
  ) {
    scope.post(
      '/session',
      {
        schema: {
          tags: ['session'],
          body: Type.Object({
            email: EmailSchema,
            password: PasswordSchema,
          }),
          response: {
            200: Type.Object({
              user: Type.Object({
                id: Uuid,
                firstName: Type.String(),
                lastName: Type.String(),
                email: EmailSchema,
                username: Type.String(),
                birthDate: DateSchema,
                gender: Type.Enum(Gender),
                profilePicture: Type.String(),
              }),
              token: Type.String(),
            }),
          },
        },
      },
      async (req, reply) => {
        const { email, password } = req.body
        const user = await this.service.authenticate(email, password)
        if (!user) {
          return reply.unauthorized('Invalid email or password')
        }
        req.session.setUser(user)
        return reply.send({
          user: req.session.user!,
          token: req.session.token,
        })
      },
    )
    scope.get(
      '/session',
      {
        schema: {
          tags: ['session'],
          response: {
            200: Type.Object({
              id: Uuid,
              firstName: Type.String(),
              lastName: Type.String(),
              email: EmailSchema,
              username: Type.String(),
              birthDate: DateSchema,
              gender: Type.Enum(Gender),
              profilePicture: Type.String(),
            }),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        return reply.send(req.session.user)
      },
    )
    scope.post(
      '/session/forgot-password',
      {
        schema: {
          tags: ['session'],
          body: Type.Object({
            email: EmailSchema,
          }),
          response: {
            201: Type.Null(),
          },
        },
      },
      async (req, reply) => {
        const { email } = req.body
        await this.service.forgotPassword(email)
        return reply.status(201).send()
      },
    )
    scope.post(
      '/session/verify-code',
      {
        schema: {
          tags: ['session'],
          body: Type.Object({
            code: Type.String(),
          }),
          response: {
            200: Type.Null(),
          },
        },
      },
      async (req, reply) => {
        const { code } = req.body
        await this.service.verifyCode(code)
        return reply.status(200).send()
      },
    )
    scope.post(
      '/session/reset-password',
      {
        schema: {
          tags: ['session'],
          body: Type.Object({
            code: Type.String(),
            password: PasswordSchema,
          }),
          response: {
            201: Type.Null(),
          },
        },
      },
      async (req, reply) => {
        const { code, password } = req.body
        await this.service.resetPassword(code, password)
        return reply.status(201).send()
      },
    )
  }
}
