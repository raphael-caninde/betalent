import type { EventService } from '@module/event/core/service/event-service.js'
import type { EventPluginInstance } from '@module/event/infra/http/event-plugin.js'
import { DateSchema, UserGenderSchema } from '@shared/core/schema/schemas.js'
import { Type } from '@sinclair/typebox'

export class EventController {
  constructor(
    scope: EventPluginInstance,
    private eventService: EventService,
  ) {
    scope.get(
      '/events/:id',
      {
        schema: {
          tags: ['events'],
          params: Type.Object({
            id: Type.String(),
          }),
          response: {
            200: Type.Object({
              id: Type.String(),
              image: Type.String(),
              title: Type.String(),
              description: Type.String(),
              latitude: Type.Number(),
              longitude: Type.Number(),
              address: Type.String(),
              neighborhood: Type.String(),
              city: Type.String(),
              country: Type.String(),
              postalCode: Type.String(),
              startDate: DateSchema,
              endDate: DateSchema,
              isInterested: Type.Boolean(),
              isCheckedIn: Type.Boolean(),
              totalCheckIns: Type.Number(),
              totalInterested: Type.Number(),
              checkInUsers: Type.Array(
                Type.Object({
                  profilePicture: Type.String(),
                }),
              ),
              interestedUsers: Type.Array(
                Type.Object({
                  profilePicture: Type.String(),
                }),
              ),
              isUnderOneKilometer: Type.Boolean(),
              isUnderFiftyKilometers: Type.Boolean(),
              isHappening: Type.Boolean(),
            }),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const userId = req.session.user.id
        const event = await this.eventService.findById(req.params.id, userId)
        return reply.send(event)
      },
    )

    scope.get(
      '/events',
      {
        schema: {
          tags: ['events'],
          response: {
            200: Type.Array(
              Type.Object({
                id: Type.String(),
                image: Type.String(),
                title: Type.String(),
                description: Type.String(),
                isInterested: Type.Boolean(),
                isCheckedIn: Type.Boolean(),
                totalCheckIns: Type.Number(),
                totalInterested: Type.Number(),
                checkInUsers: Type.Array(
                  Type.Object({
                    profilePicture: Type.String(),
                    isUnderFiftyKilometers: Type.Optional(Type.Boolean()),
                  }),
                ),
                interestedUsers: Type.Array(
                  Type.Object({
                    profilePicture: Type.String(),
                  }),
                ),
                isUnderFiftyKilometers: Type.Boolean(),
                isHappening: Type.Boolean(),
              }),
            ),
          },
          querystring: Type.Object({
            state: Type.Optional(Type.String()),
            categoryId: Type.Optional(Type.String()),
          }),
        },
        authentication: true,
      },
      async (req, reply) => {
        const userId = req.session.user.id
        const events = await this.eventService.getAll({
          userId,
          state: req.query.state,
          categoryId: req.query.categoryId,
        })
        return reply.send(events)
      },
    )

    scope.get(
      '/events/featured',
      {
        schema: {
          tags: ['events'],
          response: {
            200: Type.Array(
              Type.Object({
                id: Type.String(),
                image: Type.String(),
              }),
            ),
          },
        },
        authentication: true,
      },
      async (_req, reply) => {
        const events = await this.eventService.getAllFeatured()
        return reply.send(events)
      },
    )

    scope.get(
      '/events/:id/interested',
      {
        schema: {
          tags: ['events'],
          params: Type.Object({
            id: Type.String(),
          }),
          response: {
            200: Type.Array(
              Type.Object({
                id: Type.String(),
                firstName: Type.String(),
                lastName: Type.String(),
                profilePicture: Type.Union([Type.String(), Type.Null()]),
                bio: Type.Optional(Type.Union([Type.String(), Type.Null()])),
                gender: UserGenderSchema,
                birthDate: DateSchema,
              }),
            ),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const interestedUsers = await this.eventService.getInterestedUsers(
          req.params.id,
          req.session.user.id,
        )
        return reply.send(interestedUsers)
      },
    )

    scope.post(
      '/events/:id/interested',
      {
        schema: {
          tags: ['events'],
          params: Type.Object({
            id: Type.String(),
          }),
          response: {
            201: Type.Null(),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const userId = req.session.user.id
        await this.eventService.addUserToInterested(req.params.id, userId)
        return reply.status(201).send(null)
      },
    )

    scope.get(
      '/events/:id/checkins',
      {
        schema: {
          tags: ['events'],
          params: Type.Object({
            id: Type.String(),
          }),
          response: {
            200: Type.Array(
              Type.Object({
                id: Type.String(),
                firstName: Type.String(),
                lastName: Type.String(),
                profilePicture: Type.Union([Type.String(), Type.Null()]),
                bio: Type.Optional(Type.Union([Type.String(), Type.Null()])),
                gender: UserGenderSchema,
                birthDate: DateSchema,
              }),
            ),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const checkInUsers = await this.eventService.getCheckInUsers(
          req.params.id,
          req.session.user.id,
        )
        return reply.send(checkInUsers)
      },
    )

    scope.post(
      '/events/:id/checkins',
      {
        schema: {
          tags: ['events'],
          params: Type.Object({
            id: Type.String(),
          }),
          response: {
            201: Type.Null(),
          },
        },
        authentication: true,
      },
      async (req, reply) => {
        const userId = req.session.user.id
        await this.eventService.addUserToCheckIn(req.params.id, userId)
        return reply.status(201).send(null)
      },
    )
  }
}
