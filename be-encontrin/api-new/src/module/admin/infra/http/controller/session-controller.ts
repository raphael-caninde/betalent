import type { SessionService } from '@module/admin/core/service/session-service.js'
import type { IdentityPluginInstance } from '@module/admin/infra/http/identity-plugin.js'
import { EmailSchema, PasswordSchema, Uuid } from '@shared/core/schema/schemas.js'
import { Type } from '@sinclair/typebox'

const AdminEmailSchema = { ...EmailSchema }
AdminEmailSchema.examples = ['admin@encontrin.com']

export class SessionController {
  constructor(
    scope: IdentityPluginInstance,
    private readonly service: SessionService,
  ) {
    scope.post(
      '/session',
      {
        schema: {
          tags: ['admin'],
          body: Type.Object({
            email: AdminEmailSchema,
            password: PasswordSchema,
          }),
          response: {
            200: Type.Object({
              admin: Type.Object({
                id: Uuid,
                email: AdminEmailSchema,
              }),
              token: Type.String(),
            }),
          },
        },
      },
      async (req, reply) => {
        const { email, password } = req.body
        const admin = await this.service.authenticate(email, password)
        if (!admin) {
          return reply.unauthorized('Invalid email or password')
        }
        req.session.setAdmin(admin)
        return reply.send({
          admin: req.session.admin!,
          token: req.session.token,
        })
      },
    )
    scope.get(
      '/session',
      {
        schema: {
          tags: ['admin'],
          response: {
            200: Type.Object({
              id: Uuid,
              email: AdminEmailSchema,
            }),
          },
        },
        authentication: 'admin',
      },
      async (req, reply) => {
        return reply.status(200).send(req.session.admin)
      },
    )
  }
}
