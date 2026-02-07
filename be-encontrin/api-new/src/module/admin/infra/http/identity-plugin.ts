import { FZKitPlugin } from '@fzkit/base'
import { CategoryService } from '@module/admin/core/service/category-service.js'
import { EventService } from '@module/admin/core/service/event-service.js'
import { SessionService } from '@module/admin/core/service/session-service.js'
import { AdminDao } from '@module/admin/infra/dao/admin-dao.js'
import { CategoryDao } from '@module/admin/infra/dao/category-dao.js'
import { EventDao } from '@module/admin/infra/dao/event-dao.js'
import { CategoryController } from '@module/admin/infra/http/controller/category-controller.js'
import { EventController } from '@module/admin/infra/http/controller/event-controller.js'
import { SessionController } from '@module/admin/infra/http/controller/session-controller.js'
import type { FastifyInstance } from 'fastify'

export interface IdentityPluginInstance extends FastifyInstance {}

export class IdentityAdminPlugin extends FZKitPlugin<IdentityPluginInstance> {
  protected override plugin(scope: IdentityPluginInstance): Promise<void> {
    const adminDao = new AdminDao(scope.db)
    const categoryDao = new CategoryDao(scope.db)
    const eventDao = new EventDao(scope.db)
    const categoryService = new CategoryService(categoryDao)
    const eventService = new EventService(eventDao)
    const sessionService = new SessionService(adminDao)
    new CategoryController(scope, categoryService)
    new EventController(scope, eventService)
    new SessionController(scope, sessionService)
    return Promise.resolve()
  }
}
