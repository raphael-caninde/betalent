import { FZKitPlugin } from '@fzkit/base'
import { CategoryService } from '@module/event/core/service/category-service.js'
import type { FastifyInstance } from 'fastify'
import { EventService } from '../../core/service/event-service.js'
import { CategoryDao } from '../dao/category-dao.js'
import { EventDao } from '../dao/event-dao.js'
import { CategoryController } from './controller/category-controller.js'
import { EventController } from './controller/event-controller.js'

export interface EventPluginInstance extends FastifyInstance {}

export class EventPlugin extends FZKitPlugin<EventPluginInstance> {
  protected override plugin(scope: EventPluginInstance): Promise<void> {
    const eventDao = new EventDao(scope.db)
    const categoryDao = new CategoryDao(scope.db)
    const eventService = new EventService(eventDao)
    const categoryService = new CategoryService(categoryDao)
    new EventController(scope, eventService)
    new CategoryController(scope, categoryService)
    return Promise.resolve()
  }
}
