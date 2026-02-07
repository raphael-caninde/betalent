import { tp } from '@clickmax/api-utils'
import { Type } from '@sinclair/typebox'
import { CreateUserSchema } from './models.js'

export const UsersRoutes = tp(async (scope) => {
  scope.addSchema(CreateUserSchema)

  scope.post(
    '/user/create',
    {
      onRequest: scope.authorizeAdmin,
      schema: {
        tags: ['Users'],
        operationId: 'createUser',
        body: CreateUserSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      await this.adminServices.users.createUser(req.body, req.log)
    },
  )
})
