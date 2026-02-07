import type { CategoryService } from '@module/admin/core/service/category-service.js'
import type { IdentityPluginInstance } from '@module/admin/infra/http/identity-plugin.js'
import { Type } from '@sinclair/typebox'

export class CategoryController {
  constructor(
    scope: IdentityPluginInstance,
    private categoryService: CategoryService,
  ) {
    scope.get(
      '/events/categories',
      {
        schema: {
          tags: ['admin'],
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
        authentication: 'admin',
        paginate: true,
      },
      async (req, reply) => {
        const events = await this.categoryService.list(req.paginate)
        return reply.paginate(events)
      },
    )

    scope.post(
      '/events/categories',
      {
        schema: {
          tags: ['admin'],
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
        authentication: 'admin',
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
          tags: ['admin'],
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
        authentication: 'admin',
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
          tags: ['admin'],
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
        authentication: 'admin',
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
          tags: ['admin'],
          params: Type.Object({
            id: Type.String(),
          }),
          response: {
            204: Type.Object({}),
          },
        },
        authentication: 'admin',
      },
      async (req, reply) => {
        await this.categoryService.delete(req.params.id)
        return reply.status(204).send({})
      },
    )
  }
}
