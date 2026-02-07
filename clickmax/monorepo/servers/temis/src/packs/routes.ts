import { tp } from '@clickmax/api-utils'
import { PacksSchema } from '@clickmax/models/api'
import { PaginateOutputSchema, Uuid } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'
import {
  AppendToPackSchema,
  CreatePackResponse,
  CreatePackSchema,
  GetPackResponseSchema,
  ListPacksQuerystringSchema,
  UpdatePackSchema,
} from './models.js'

export const packsRoutes = tp(async (scope) => {
  scope.post(
    '/packs',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Packs'],
        operationId: 'createPack',
        body: CreatePackSchema,
        response: { '2xx': CreatePackResponse },
      },
    },
    async function (req) {
      return await this.services.packsService.createPack(req.session.user.id, req.body)
    },
  )

  scope.get(
    '/packs',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Packs'],
        operationId: 'listPacks',
        querystring: ListPacksQuerystringSchema,
        response: { '2xx': PaginateOutputSchema(PacksSchema) },
      },
    },
    async function (req) {
      return await this.services.packsService.listPacks(req.session.user.id, req.query)
    },
  )

  scope.get(
    '/packs/:packId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getPackById',
        tags: ['Packs'],
        params: Type.Object({ packId: Uuid }),
        response: { '2xx': GetPackResponseSchema },
      },
    },
    async function (req) {
      return await this.services.packsService.getPackById(req.session.user.id, req.params.packId)
    },
  )

  scope.delete(
    '/packs/:packId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'deletePack',
        tags: ['Packs'],
        params: Type.Object({ packId: Uuid }),
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      return await this.services.packsService.deletePack(req.session.user.id, req.params.packId)
    },
  )

  scope.put(
    '/packs/:packId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'updatePack',
        tags: ['Packs'],
        params: Type.Object({ packId: Uuid }),
        body: UpdatePackSchema,
        response: { '2xx': Type.Boolean() },
      },
    },
    async function (req) {
      await this.services.packsService.updatePack(req.session.user.id, req.params.packId, req.body)
    },
  )

  scope.post(
    '/packs/:packId/append',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'appendToPack',
        tags: ['Packs'],
        params: Type.Object({ packId: Uuid }),
        body: AppendToPackSchema,
        response: { '2xx': PacksSchema },
      },
    },
    async function (req) {
      return await this.services.packsService.appendToPack(
        req.session.user.id,
        req.params.packId,
        req.body,
      )
    },
  )
})
