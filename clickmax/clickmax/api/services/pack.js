import {
  paginate,
  paginateToLimitOffset,
} from '@clickmax/base-models'
import { randomUUID } from 'node:crypto'
import { httpErrors } from '@fastify/sensible'

export default async function(scope) {
  const { object, string, number, array } = scope.schema

  scope.get('/packs', {
    handler: list,
    onRequest: scope.authorize,
    schema: {
      querystring: object({
        page: number(),
        perPage: number(),
      }),
    },
  })

  scope.get('/packs/:packId', {
    handler: show,
    onRequest: scope.authorize,
  })

  scope.post('/packs', {
    handler: register,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {
          name: string(),
        },
        {
          funnelIds: array(),
          pageIds: array(),
          cloakerIds: array(),
          assetIds: array(),
          flowIds: array(),
        },
      ),
    },
  })

  scope.put('/packs/:packId', {
    handler: update,
    onRequest: scope.authorize,
    schema: {
      body: object(
        {},
        {
          name: string(),
          funnelIds: array(),
          pageIds: array(),
          cloakerIds: array(),
          assetIds: array(),
          flowIds: array(),
        },
      ),
    },
  })

  scope.delete('/packs/:packId', {
    handler: destroy,
    onRequest: scope.authorize,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function list(req, reply) {
  const { id: userId } = req.session.user
  const {
    page = 1,
    perPage = 10,
  } = req.query
  const { limit, offset } = paginateToLimitOffset({ page, perPage })

  const packs = await req.server.apiDb
    .selectFrom('Packs')
    .select(({ fn }) => [
      fn.countAll().over().as('total'),
      'Packs.name',
      'Packs.id',
      'Packs.owner_id',
      'Packs.funnels',
      'Packs.cloakers',
      'Packs.assets',
      'Packs.flows',
      'Packs.created_at',
      'Packs.updated_at',
    ])
    .where('Packs.deleted_at', 'is', null)
    .where('Packs.owner_id', '=', userId)
    .groupBy('Packs.id')
    .limit(limit)
    .offset(offset)
    .execute()

  return reply.send(
    paginate(
      packs,
      packs?.[0]?.total || 0,
      perPage,
    ),
  )
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function show(req, reply) {
  const { id: userId } = req.session.user
  const { packId } = req.params

  const pack = await req.server.apiDb
    .selectFrom('Packs')
    .selectAll()
    .where('Packs.deleted_at', 'is', null)
    .where('Packs.owner_id', '=', userId)
    .where('Packs.id', '=', packId)
    .executeTakeFirstOrThrow(() => httpErrors.notFound(`Pack with id: ${packId}, was not found!`))

  return reply.send(pack)
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function register(req, reply) {
  const { id: userId } = req.session.user
  const {
    name,
    funnelIds,
    pageIds,
    cloakerIds,
    assetIds,
    flowIds,
  } = req.body

  const [pack] = await req.server.apiDb
    .insertInto('Packs')
    .values({
      id: randomUUID(),
      name,
      ownerId: userId,
      funnels: funnelIds,
      pages: pageIds,
      cloakers: cloakerIds,
      assets: assetIds,
      flows: flowIds,
    })
    .returning([
      'Packs.name',
      'Packs.id',
      'Packs.owner_id',
      'Packs.funnels',
      'Packs.cloakers',
      'Packs.assets',
      'Packs.flows',
      'Packs.created_at',
      'Packs.updated_at',
    ])
    .execute()

  return reply.status(201).send(pack)
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function update(req, reply) {
  const { id: userId } = req.session.user
  const { packId } = req.params
  const {
    name,
    funnelIds = [],
    pageIds = [],
    cloakerIds = [],
    assetIds = [],
    flowIds = [],
  } = req.body

  const currentPack = await req.server.apiDb
    .selectFrom('Packs')
    .select([
      'Packs.id',
      'Packs.funnels',
      'Packs.pages',
      'Packs.cloakers',
      'Packs.assets',
      'Packs.flows',
    ])
    .where('Packs.deleted_at', 'is', null)
    .where('Packs.owner_id', '=', userId)
    .where('Packs.id', '=', packId)
    .executeTakeFirstOrThrow(() => httpErrors.notFound(`Pack with id: ${packId}, was not found!`))

  const funnels = [...currentPack.funnels, ...funnelIds]
  const pages = [...currentPack.pages, ...pageIds]
  const cloakers = [...currentPack.cloakers, ...cloakerIds]
  const assets = [...currentPack.assets, ...assetIds]
  const flows = [...currentPack.flows, ...flowIds]

  const updatedPack = await req.server.apiDb
    .updateTable('Packs')
    .set({
      name,
      funnels,
      pages,
      cloakers,
      assets,
      flows,
      updatedAt: new Date(),
    })
    .where('Packs.id', '=', currentPack.id)
    .returning([
      'Packs.name',
      'Packs.id',
      'Packs.owner_id',
      'Packs.funnels',
      'Packs.cloakers',
      'Packs.assets',
      'Packs.flows',
      'Packs.created_at',
      'Packs.updated_at',
    ])
    .executeTakeFirst()

  return reply.send(updatedPack)
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @param {import('fastify').FastifyReply} reply
 * @returns
*/
async function destroy(req, reply) {
  const { id: userId } = req.session.user
  const { packId } = req.params

  await req.server.apiDb
    .updateTable('Packs')
    .set({
      updatedAt: new Date(),
      deletedAt: new Date(),
    })
    .where('Packs.id', '=', packId)
    .where('Packs.owner_id', '=', userId)
    .where('Packs.deleted_at', 'is', null)
    .executeTakeFirstOrThrow(() => httpErrors.notFound(`Pack with id: ${packId}, was not found!`))

  return reply.send({ ok: true })
}
