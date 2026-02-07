import { FZKitPlugin } from '@fzkit/base'
import type { FastifyInstance } from 'fastify'
import { S3AvatarController } from './controller/s3-avatar-controller.js'
import { S3ChatController } from './controller/s3-chat-controller.js'
import { S3EventController } from './controller/s3-event-controller.js'

export interface S3PluginInstance extends FastifyInstance {}

export class S3Plugin extends FZKitPlugin<S3PluginInstance> {
  protected override plugin(scope: S3PluginInstance): Promise<void> {
    new S3AvatarController(scope)
    new S3ChatController(scope)
    new S3EventController(scope)
    return Promise.resolve()
  }
}
