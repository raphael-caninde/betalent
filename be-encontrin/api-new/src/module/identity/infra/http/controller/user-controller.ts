import type { UserService } from '@module/identity/core/service/user-service.js'
import type { IdentityPluginInstance } from '@module/identity/infra/http/identity-plugin.js'
import { EmailSchema, PasswordSchema, UserGenderSchema } from '@shared/core/schema/schemas.js'
import { Type } from '@sinclair/typebox'

const CreateUserSchema = Type.Object({
  email: EmailSchema,
  password: PasswordSchema,
  firstName: Type.String(),
  lastName: Type.String(),
  bio: Type.Optional(Type.String()),
  birthDate: Type.String({
    format: 'date-time',
  }),
  username: Type.String({
    minLength: 3,
    pattern: '^[a-zA-Z0-9_]+$',
  }),
  gender: UserGenderSchema,
  profilePicture: Type.Optional(Type.String()),
  provider: Type.Optional(Type.String()),
  oneSignalId: Type.Optional(Type.String()),
})

const UpdateUserSchema = Type.Partial(CreateUserSchema)

export class UserController {
  constructor(
    scope: IdentityPluginInstance,
    private userService: UserService,
  ) {
    scope.post(
      '/users',
      {
        schema: {
          tags: ['users'],
          body: CreateUserSchema,
        },
      },
      async (req, reply) => {
        const body = req.body
        const user = await this.userService.create({
          birthDate: body.birthDate,
          email: body.email,
          firstName: body.firstName,
          gender: body.gender,
          lastName: body.lastName,
          password: body.password,
          username: body.username,
          profilePicture: body.profilePicture ?? '',
          bio: body.bio,
        })
        req.session.setUser(user)
        return reply.send({ user, token: req.session.token })
      },
    )
    scope.put(
      '/users/me',
      {
        schema: {
          tags: ['users'],
          body: UpdateUserSchema,
        },
        authentication: true,
      },
      async (req, reply) => {
        const user = await this.userService.update(req.session.user.id, {
          email: req.body.email,
          password: req.body.password,
          firstName: req.body.firstName,
          lastName: req.body.lastName,
          bio: req.body.bio,
          birthDate: req.body.birthDate,
          username: req.body.username,
          gender: req.body.gender,
          profilePicture: req.body.profilePicture,
          oneSignalId: req.body.oneSignalId,
        })
        req.session.setUser(user)
        return reply.send(user)
      },
    )
    scope.delete(
      '/users/me',
      {
        schema: {
          tags: ['users'],
          response: {
            204: Type.Object({
              ok: Type.Boolean(),
            }),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        await this.userService.delete(req.session.user.id)
        req.session.destroy()
        return reply.status(204).send({ ok: true })
      },
    )
  }
}
