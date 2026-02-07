import type { IdentityPluginInstance } from '@module/identity/infra/http/identity-plugin.js'
import { Type } from '@sinclair/typebox'
import type { UserDao } from '../../dao/user-dao.js'

export class GeolocationController {
  constructor(
    scope: IdentityPluginInstance,
    private userDao: UserDao,
  ) {
    scope.post(
      '/geolocation',
      {
        schema: {
          tags: ['geolocation'],
          body: Type.Object({
            latitude: Type.Number(),
            longitude: Type.Number(),
          }),
        },
        authentication: true,
      },
      async (req, reply) => {
        const { id: userId } = req.session.user
        const { latitude, longitude } = req.body

        await this.userDao.update(userId, { latitude, longitude, lastLocationAt: new Date() })

        return reply.status(201).send()
      },
    )
  }
}
