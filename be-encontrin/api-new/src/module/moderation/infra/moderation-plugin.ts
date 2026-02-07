import { FZKitPlugin } from '@fzkit/base'
import type { FastifyInstance } from 'fastify'
import { BlockUserDao } from './dao/block-user-dao.js'
import { BlockUserController } from './http/controller/block-user-controller.js'

export interface ModerationPluginInstance extends FastifyInstance {}

export class ModerationPlugin extends FZKitPlugin<ModerationPluginInstance> {
  protected override plugin(scope: ModerationPluginInstance): Promise<void> {
    const blockedUserDao = new BlockUserDao(scope.db)
    new BlockUserController(scope, blockedUserDao)
    return Promise.resolve()
  }
}
