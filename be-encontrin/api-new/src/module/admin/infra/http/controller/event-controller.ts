import type { EventService } from '@module/admin/core/service/event-service.js'
import type { IdentityPluginInstance } from '@module/admin/infra/http/identity-plugin.js'
import { DateSchema, Nullable, Uuid } from '@shared/core/schema/schemas.js'
import { Type } from '@sinclair/typebox'

export class EventController {
  constructor(
    scope: IdentityPluginInstance,
    private eventService: EventService,
  ) {
    scope.get(
      '/events',
      {
        schema: {
          tags: ['admin'],
          response: {
            200: Type.Array(
              Type.Object({
                id: Uuid,
                title: Type.String(),
                description: Type.String(),
                startDate: DateSchema,
                endDate: DateSchema,
                createdAt: DateSchema,
                updatedAt: Nullable(DateSchema),
                categoryId: Uuid,
                link: Nullable(Type.String()),
                image: Type.String(),
                isActive: Type.Boolean(),
                isFeatured: Type.Boolean(),
                limit: Nullable(Type.Number()),
                latitude: Type.Number(),
                longitude: Type.Number(),
                address: Type.String(),
                neighborhood: Type.String(),
                city: Type.String(),
                country: Type.String(),
                state: Type.String(),
                postalCode: Type.String(),
              }),
            ),
          },
          querystring: Type.Object({
            search: Type.Optional(Type.String()),
          }),
        },
        authentication: 'admin',
        paginate: true,
      },
      async (req, reply) => {
        const events = await this.eventService.listAll({ ...req.paginate, ...req.query })
        return reply.paginate(events)
      },
    )

    scope.post(
      '/events',
      {
        schema: {
          tags: ['admin'],
          body: Type.Object({
            title: Type.String(),
            description: Type.String(),
            startDate: DateSchema,
            endDate: DateSchema,
            categoryId: Uuid,
            link: Nullable(Type.String()),
            image: Type.String(),
            isActive: Type.Boolean(),
            isFeatured: Type.Boolean(),
            limit: Nullable(Type.Number()),
            latitude: Type.Number(),
            longitude: Type.Number(),
            address: Type.String(),
            neighborhood: Type.String(),
            city: Type.String(),
            country: Type.String(),
            state: Type.String(),
            postalCode: Type.String(),
          }),
          response: {
            201: Type.Object({
              id: Uuid,
              title: Type.String(),
              description: Type.String(),
              startDate: DateSchema,
              endDate: DateSchema,
              createdAt: DateSchema,
              updatedAt: Nullable(DateSchema),
              categoryId: Uuid,
              link: Nullable(Type.String()),
              image: Type.String(),
              isActive: Type.Boolean(),
              isFeatured: Type.Boolean(),
              limit: Nullable(Type.Number()),
              latitude: Type.Number(),
              longitude: Type.Number(),
              address: Type.String(),
              neighborhood: Type.String(),
              city: Type.String(),
              country: Type.String(),
              state: Type.String(),
              postalCode: Type.String(),
            }),
          },
        },
        authentication: 'admin',
      },
      async (req, reply) => {
        const event = await this.eventService.create({
          ...req.body,
          latitude: String(req.body.latitude),
          longitude: String(req.body.longitude),
        })
        return reply.status(201).send(event)
      },
    )

    scope.get(
      '/events/:id',
      {
        schema: {
          tags: ['admin'],
          params: Type.Object({
            id: Uuid,
          }),
          response: {
            200: Type.Object({
              id: Uuid,
              title: Type.String(),
              description: Type.String(),
              startDate: DateSchema,
              endDate: DateSchema,
              createdAt: DateSchema,
              updatedAt: Nullable(DateSchema),
              categoryId: Uuid,
              link: Nullable(Type.String()),
              image: Type.String(),
              isActive: Type.Boolean(),
              isFeatured: Type.Boolean(),
              limit: Nullable(Type.Number()),
              latitude: Type.Number(),
              longitude: Type.Number(),
              address: Type.String(),
              neighborhood: Type.String(),
              city: Type.String(),
              country: Type.String(),
              state: Type.String(),
              postalCode: Type.String(),
            }),
          },
        },
        authentication: 'admin',
      },
      async (req, reply) => {
        const event = await this.eventService.findById(req.params.id)
        return reply.send(event)
      },
    )

    scope.put(
      '/events/:id',
      {
        schema: {
          tags: ['admin'],
          params: Type.Object({
            id: Uuid,
          }),
          body: Type.Object({
            title: Type.Optional(Type.String()),
            description: Type.Optional(Type.String()),
            startDate: Type.Optional(Type.String()),
            endDate: Type.Optional(Type.String()),
            categoryId: Type.Optional(Uuid),
            link: Type.Optional(Nullable(Type.String())),
            image: Type.Optional(Type.String()),
            isActive: Type.Optional(Type.Boolean()),
            isFeatured: Type.Optional(Type.Boolean()),
            limit: Type.Optional(Nullable(Type.Number())),
            latitude: Type.Optional(Type.Number()),
            longitude: Type.Optional(Type.Number()),
            address: Type.Optional(Type.String()),
            neighborhood: Type.Optional(Type.String()),
            city: Type.Optional(Type.String()),
            country: Type.Optional(Type.String()),
            state: Type.Optional(Type.String()),
            postalCode: Type.Optional(Type.String()),
          }),
          response: {
            200: Type.Object({
              id: Uuid,
              title: Type.String(),
              description: Type.String(),
              startDate: DateSchema,
              endDate: DateSchema,
              createdAt: DateSchema,
              updatedAt: Nullable(DateSchema),
              categoryId: Uuid,
              link: Nullable(Type.String()),
              image: Type.String(),
              isActive: Type.Boolean(),
              isFeatured: Type.Boolean(),
              limit: Nullable(Type.Number()),
              latitude: Type.Number(),
              longitude: Type.Number(),
              address: Type.String(),
              neighborhood: Type.String(),
              city: Type.String(),
              country: Type.String(),
              state: Type.String(),
              postalCode: Type.String(),
            }),
          },
        },
        authentication: 'admin',
      },
      async (req, reply) => {
        const event = await this.eventService.update(req.params.id, {
          ...req.body,
          latitude: req.body.latitude ? String(req.body.latitude) : undefined,
          longitude: req.body.longitude ? String(req.body.longitude) : undefined,
        })
        return reply.send(event)
      },
    )

    scope.delete(
      '/events/:id',
      {
        schema: {
          tags: ['admin'],
          params: Type.Object({
            id: Uuid,
          }),
          response: {
            204: Type.Null(),
          },
        },
        authentication: 'admin',
      },
      async (req, reply) => {
        await this.eventService.delete(req.params.id)
        return reply.status(204).send()
      },
    )
  }
}
