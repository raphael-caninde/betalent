import type { IdentityPluginInstance } from '@module/identity/infra/http/identity-plugin.js'
import { Type } from '@sinclair/typebox'
import type { BlockUserDao } from '../../dao/block-user-dao.js'

const BlockUserSchema = Type.Object({
  id: Type.String(),
})

const DeleteBlockUserSchema = Type.Object({
  id: Type.String(),
})

export class BlockUserController {
  constructor(scope: IdentityPluginInstance, dao: BlockUserDao) {
    scope.get(
      '/moderation/blocks',
      {
        schema: {
          tags: ['moderation'],
          response: {
            200: Type.Array(
              Type.Object({
                id: Type.String(),
                blockedId: Type.String(),
                blockerId: Type.String(),
                firstName: Type.String(),
                lastName: Type.String(),
                profilePicture: Type.String(),
              }),
            ),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const blockedUsers = (await dao.findAllByBlockerId(req.session.user.id)).map(
          (blockedUser) => ({
            ...blockedUser,
            profilePicture: scope.storage.user.getSignedUrl(blockedUser.profilePicture),
          }),
        )
        return reply.send(blockedUsers)
      },
    )
    scope.post(
      '/moderation/block/:id',
      {
        authentication: true,
        schema: {
          tags: ['moderation'],
          params: BlockUserSchema,
        },
      },
      async (req, reply) => {
        const { id } = req.params
        const blockedUser = await dao.create({ blockedId: id, blockerId: req.session.user.id })
        return reply.send(blockedUser)
      },
    )
    scope.delete(
      '/moderation/block/:id',
      {
        authentication: true,
        schema: {
          tags: ['moderation'],
          params: DeleteBlockUserSchema,
        },
      },
      async (req, reply) => {
        const { id } = req.params
        await dao.remove(id)
        return reply.send({ ok: true })
      },
    )
  }
}
