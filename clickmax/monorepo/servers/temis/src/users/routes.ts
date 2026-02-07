import { tp } from '@clickmax/api-utils'
import { Type } from '@sinclair/typebox'
import { setUserSession } from '../util/session.js'
import { UpdateUsersImageResponse, UpdateUsersResponse, UpdateUsersSchema } from './models.js'

export const usersRoutes = tp(async (scope) => {
  scope.addSchema(UpdateUsersSchema)

  scope.put(
    '/users/self',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Users'],
        operationId: 'updateUser',
        body: UpdateUsersSchema,
        response: { '2xx': UpdateUsersResponse },
      },
    },
    async function (req) {
      const user = await this.services.usersService.updateUser(req.session.user.id, req.body)

      await setUserSession(req.session, user)

      return user
    },
  )

  scope.put(
    '/users/image',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Users'],
        operationId: 'updateUserImage',
        body: Type.Object({
          mimetype: Type.String(),
        }),
        response: { '2xx': UpdateUsersImageResponse },
      },
    },
    async function (req) {
      return await this.services.usersService.updateUserImage(
        req.session.user.id,
        req.body.mimetype,
      )
    },
  )

  scope.delete(
    '/users/image',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Users'],
        operationId: 'removeUserImage',
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.services.usersService.removeUserImage(req.session.user.id)
    },
  )
})
