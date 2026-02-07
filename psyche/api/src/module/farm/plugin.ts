import { DatabaseFastifyPlugin } from '@shared/database/plugin.js'
import { Uuid } from '@shared/database/utils.js'
import { FastifyPlugin } from '@shared/http/fastify-plugin.js'
import { catchError } from '@shared/lib/catch-errors.js'
import { translateEntities } from '@shared/lib/translate-entities.js'
import { Type } from '@sinclair/typebox'
import type { FastifyInstance } from 'fastify'
import { FarmDao } from './dao/farm-dao.js'
import { FieldPlotDao } from './dao/fieldPlot-dao.js'
import { CropNotFound, FarmNotFound, FieldPlotNotFound } from './exceptions.js'
import {
  CreateFarmSchema,
  CreateFieldPlotResponseSchema,
  CreateFieldPlotSchema,
  CropResponseSchema,
  FarmResponseSchema,
  FieldPlotByIdResponseSchema,
  FieldPlotResponseSchema,
  UpdateFarmSchema,
  UpdateFieldPlotSchema,
} from './schemas.js'
import { FarmService } from './services/farm-service.js'
import { FieldPlotService } from './services/fieldPlot-service.js'

export interface FarmFastifyInstance extends FastifyInstance {}

export class FarmFastifyPlugin extends FastifyPlugin<FarmFastifyInstance> {
  override dependencies = [DatabaseFastifyPlugin.name]

  protected override async plugin(scope: FarmFastifyInstance) {
    const farmDao = new FarmDao(scope.db)
    const farmService = new FarmService(farmDao)
    const fieldPlotDao = new FieldPlotDao(scope.db)
    const fieldPlotService = new FieldPlotService(fieldPlotDao, farmDao)
    scope.get(
      '/organization/:organizationId/farm/:farmId',
      {
        schema: {
          tags: ['farm'],
          params: Type.Object({
            farmId: Uuid,
            organizationId: Uuid,
          }),
          response: {
            200: FarmResponseSchema,
          },
        },
        authentication: {
          throwUnlessCanAnd: [
            {
              action: 'read',
              subject: 'organization',
            },
          ],
        },
      },
      async (req, reply) => {
        const { farmId, organizationId } = req.params
        const [error, farms] = await catchError(farmService.getFarmById(farmId, organizationId))

        if (error) {
          return reply.notFound('farm-not-found')
        }

        return reply.send(farms)
      },
    )

    scope.get(
      '/organization/:organizationId/farm',
      {
        schema: {
          tags: ['farm'],
          params: Type.Object({
            organizationId: Uuid,
          }),
          response: { 200: Type.Array(FarmResponseSchema) },
        },
        authentication: {
          throwUnlessCanAnd: [
            {
              action: 'read',
              subject: 'organization',
            },
          ],
        },
        paginate: true,
      },
      async (req, reply) => {
        const { organizationId } = req.params
        const [error, farms] = await catchError(farmService.get(organizationId, req.paginate))

        if (error) {
          return reply.internalServerError()
        }

        return reply.paginate(farms)
      },
    )

    scope.post(
      '/organization/:organizationId/farm',
      {
        schema: {
          tags: ['farm'],
          params: Type.Object({
            organizationId: Uuid,
          }),
          body: CreateFarmSchema,
          response: { 201: FarmResponseSchema },
        },
        authentication: {
          throwUnlessCanAnd: [
            {
              action: 'create',
              subject: 'organization',
            },
          ],
        },
      },
      async (req, reply) => {
        const body = req.body
        const { organizationId } = req.params

        const [error, farm] = await catchError(farmService.createFarm(organizationId, body))

        if (error) {
          return reply.notFound('organization-not-found')
        }

        return reply.send(farm)
      },
    )

    scope.put(
      '/organization/:organizationId/farm/:farmId',
      {
        schema: {
          tags: ['farm'],
          params: Type.Object({
            farmId: Uuid,
            organizationId: Uuid,
          }),
          body: UpdateFarmSchema,
          response: { 200: FarmResponseSchema },
        },
        authentication: {
          throwUnlessCanAnd: [
            {
              action: 'update',
              subject: 'organization',
            },
          ],
        },
      },
      async (req, reply) => {
        const body = req.body
        const { farmId, organizationId } = req.params
        const [error, farm] = await catchError(farmService.updateFarm(farmId, organizationId, body))

        if (error) {
          return reply.notFound('farm-not-found')
        }

        return reply.send(farm)
      },
    )

    scope.delete(
      '/organization/:organizationId/farm/:farmId',
      {
        schema: {
          tags: ['farm'],
          params: Type.Object({
            organizationId: Uuid,
            farmId: Uuid,
          }),
          response: { 204: {} },
        },
        authentication: {
          throwUnlessCanAnd: [
            {
              action: 'delete',
              subject: 'organization',
            },
          ],
        },
      },
      async (req, reply) => {
        const { farmId, organizationId } = req.params

        const [error] = await catchError(farmService.deleteFarm(farmId, organizationId))

        if (error) {
          return reply.notFound('farm-not-found')
        }

        return reply.status(204).send()
      },
    )

    scope.post(
      '/organization/:organizationId/farm/:farmId/fieldPlot',
      {
        schema: {
          tags: ['farm'],
          params: Type.Object({
            organizationId: Uuid,
            farmId: Uuid,
          }),
          body: CreateFieldPlotSchema,
          response: { 201: CreateFieldPlotResponseSchema },
        },
        authentication: {
          throwUnlessCanAnd: [
            {
              action: 'create',
              subject: 'organization',
            },
          ],
        },
      },
      async (req, reply) => {
        const { farmId, organizationId } = req.params
        const body = req.body

        const [error, plotField] = await catchError(
          fieldPlotService.create(farmId, organizationId, body),
        )

        if (error && error instanceof FarmNotFound) {
          return reply.notFound('farm-not-found')
        }

        if (error && error instanceof CropNotFound) {
          return reply.notFound('crops-not-found')
        }

        return reply.send(plotField)
      },
    )

    scope.get(
      '/organization/:organizationId/farm/:farmId/fieldPlot',
      {
        schema: {
          tags: ['farm'],
          params: Type.Object({
            organizationId: Uuid,
            farmId: Uuid,
          }),
          response: { 200: Type.Array(FieldPlotResponseSchema) },
        },
        authentication: {
          throwUnlessCanAnd: [
            {
              action: 'read',
              subject: 'organization',
            },
          ],
        },
        paginate: true,
      },
      async (req, reply) => {
        const { organizationId, farmId } = req.params

        const [error, fieldPlots] = await catchError(
          fieldPlotService.get(farmId, organizationId, req.paginate),
        )

        if (error) {
          return reply.notFound('farm-not-found')
        }

        return reply.paginate(fieldPlots)
      },
    )

    scope.get(
      '/organization/:organizationId/farm/:farmId/fieldPlot/:id',
      {
        schema: {
          tags: ['farm'],
          params: Type.Object({
            organizationId: Uuid,
            farmId: Uuid,
            id: Uuid,
          }),
          response: {
            200: FieldPlotByIdResponseSchema,
          },
        },
        authentication: {
          throwUnlessCanAnd: [
            {
              action: 'read',
              subject: 'organization',
            },
          ],
        },
      },
      async (req, reply) => {
        const { farmId, organizationId, id } = req.params

        const [error, fieldPlot] = await catchError(
          fieldPlotService.getById(farmId, organizationId, id),
        )

        if (error && error instanceof FarmNotFound) {
          return reply.notFound('farm-not-found')
        }

        if (error) {
          return reply.notFound('field-plot-not-found')
        }

        const [{ name: localizedCropName }] = await translateEntities(
          [{ key: fieldPlot.crops }],
          req,
          'crops',
        )

        return reply.send({
          ...fieldPlot,
          crops: localizedCropName,
        })
      },
    )

    scope.put(
      '/organization/:organizationId/farm/:farmId/fieldPlot/:id',
      {
        schema: {
          tags: ['farm'],
          params: Type.Object({
            organizationId: Uuid,
            farmId: Uuid,
            id: Uuid,
          }),
          body: UpdateFieldPlotSchema,
          response: {
            200: UpdateFieldPlotSchema,
          },
        },
        authentication: {
          throwUnlessCanAnd: [
            {
              action: 'update',
              subject: 'organization',
            },
          ],
        },
      },
      async (req, reply) => {
        const { organizationId, farmId, id } = req.params
        const body = req.body

        const [error, updateFieldPlot] = await catchError(
          fieldPlotService.update(farmId, organizationId, id, body),
        )

        if (error && error instanceof FarmNotFound) {
          return reply.notFound('farm-not-found')
        }

        if (error && error instanceof CropNotFound) {
          return reply.notFound('crops-not-found')
        }

        if (error && error instanceof FieldPlotNotFound) {
          return reply.notFound('field-plot-not-found')
        }

        return reply.send(updateFieldPlot)
      },
    )

    scope.delete(
      '/organization/:organizationId/farm/:farmId/fieldPlot/:id',
      {
        schema: {
          tags: ['farm'],
          params: Type.Object({
            organizationId: Uuid,
            farmId: Uuid,
            id: Uuid,
          }),
          response: { 204: {} },
        },
        authentication: {
          throwUnlessCanAnd: [
            {
              action: 'delete',
              subject: 'organization',
            },
          ],
        },
      },
      async (req, reply) => {
        const { organizationId, farmId, id } = req.params

        const [error] = await catchError(fieldPlotService.delete(farmId, organizationId, id))

        if (error && error instanceof FarmNotFound) {
          return reply.notFound('farm-not-found')
        }

        if (error && error instanceof FieldPlotNotFound) {
          return reply.notFound('field-plot-not-found')
        }

        return reply.status(204).send()
      },
    )

    scope.get(
      '/organization/farm/fieldPlot/crops',
      {
        schema: {
          tags: ['farm'],
          response: {
            200: Type.Array(CropResponseSchema),
          },
        },
        authentication: {
          throwUnlessCanAnd: [
            {
              action: 'read',
              subject: 'organization',
            },
          ],
        },
      },
      async (_req, reply) => {
        const [error, crops] = await catchError(fieldPlotService.getCrops())

        if (error && error instanceof CropNotFound) {
          return reply.notFound('crops-not-found')
        }

        const localized = await translateEntities(crops, _req, 'crops')

        return reply.send(localized)
      },
    )
  }
}
