import type { CategoryService } from '@module/event/core/service/category-service.js'
import type { EventPluginInstance } from '@module/event/infra/http/event-plugin.js'
import { Type } from '@sinclair/typebox'

export class CategoryController {
  constructor(
    scope: EventPluginInstance,
    private categoryService: CategoryService,
  ) {
    scope.get(
      '/events/categories',
      {
        schema: {
          tags: ['events'],
          response: {
            200: Type.Array(
              Type.Object({
                id: Type.String(),
                icon: Type.String(),
                title: Type.String(),
              }),
            ),
          },
        },
        authentication: true,
      },
      async (_req, reply) => {
        const events = await this.categoryService.list()
        return reply.send(events)
      },
    )

    scope.post(
      '/events/categories',
      {
        schema: {
          tags: ['events'],
          body: Type.Object({
            icon: Type.String(),
            title: Type.String(),
          }),
          response: {
            201: Type.Object({
              id: Type.String(),
              icon: Type.String(),
              title: Type.String(),
            }),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const category = await this.categoryService.create(req.body)
        return reply.status(201).send(category)
      },
    )

    scope.get(
      '/events/categories/:id',
      {
        schema: {
          tags: ['events'],
          params: Type.Object({
            id: Type.String(),
          }),
          response: {
            200: Type.Object({
              id: Type.String(),
              icon: Type.String(),
              title: Type.String(),
            }),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const category = await this.categoryService.findById(req.params.id)
        return reply.send(category)
      },
    )

    scope.put(
      '/events/categories/:id',
      {
        schema: {
          tags: ['events'],
          params: Type.Object({
            id: Type.String(),
          }),
          body: Type.Object({
            icon: Type.Optional(Type.String()),
            title: Type.Optional(Type.String()),
          }),
          response: {
            200: Type.Object({
              id: Type.String(),
              icon: Type.String(),
              title: Type.String(),
            }),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const category = await this.categoryService.update(req.params.id, req.body)
        return reply.send(category)
      },
    )

    scope.delete(
      '/events/categories/:id',
      {
        schema: {
          tags: ['events'],
          params: Type.Object({
            id: Type.String(),
          }),
          response: {
            204: Type.Null(),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        await this.categoryService.delete(req.params.id)
        return reply.status(204).send(null)
      },
    )
  }
}
