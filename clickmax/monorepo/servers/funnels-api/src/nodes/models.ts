import { ProjectsSchema } from '@clickmax/models/api'
import { FunnelsSchema, NodesSchema } from '@clickmax/models/funnels'
import { OfferSchema } from '@clickmax/models/products'
import { type Static, Type } from '@sinclair/typebox'

const node = {
  id: NodesSchema.properties.id,
  funnelId: NodesSchema.properties.funnelId,
  parentNodeId: NodesSchema.properties.parentNodeId,
  conditionIds: NodesSchema.properties.conditionIds,
  offerId: NodesSchema.properties.offerId,
  pageId: NodesSchema.properties.pageId,
  workflowId: NodesSchema.properties.workflowId,
  tagIds: NodesSchema.properties.tagIds,
  type: NodesSchema.properties.type,
  handle: Type.Optional(NodesSchema.properties.handle),
  position: NodesSchema.properties.position,
  start: NodesSchema.properties.start,
  isStartOffer: NodesSchema.properties.isStartOffer,
  isMainStartOffer: NodesSchema.properties.isMainStartOffer,
  isStartTraffic: NodesSchema.properties.isStartTraffic,
  isMainStartTraffic: NodesSchema.properties.isMainStartTraffic,
  createdAt: NodesSchema.properties.createdAt,
  updatedAt: NodesSchema.properties.updatedAt,
  deletedAt: NodesSchema.properties.deletedAt,
}

export type GetNode = Static<typeof GetNode>
export const GetNode = Type.Object(node)

export type ListNodes = Static<typeof ListNodes>
export const ListNodes = Type.Array(GetNode)

export type GetNodeWithOffer = Static<typeof GetNodeWithOffer>
export const GetNodeWithOffer = Type.Object({
  ...node,
  offer: Type.Object({
    id: OfferSchema.properties.id,
    hash: OfferSchema.properties.hash,
  }),
})

export type PagesTypes = Static<typeof PagesTypes>
export const PagesTypes = Type.Union([
  Type.Literal('Checkout'),
  Type.Literal('Captura'),
  Type.Literal('Obrigado'),
  Type.Literal('Termos/Privacidade'),
  Type.Literal('Advertorial'),
  Type.Literal('Presell'),
  Type.Literal('Vendas'),
  Type.Literal('VSL'),
  Type.Literal('Webinário'),
])

export type ColumnTypes = Static<typeof ColumnTypes>
export const ColumnTypes = Type.Union([
  Type.Literal('created_at'),
  Type.Literal('name'),
  Type.Literal('domain_name'),
  Type.Literal('type'),
])

export type GetNodesWithOldNodesParams = Static<typeof GetNodesWithOldNodesParams>
export const GetNodesWithOldNodesParams = Type.Object({
  projectSlug: ProjectsSchema.properties.slug,
  funnelId: Type.Optional(FunnelsSchema.properties.id),
  page: Type.Number(),
  perPage: Type.Number(),
  type: Type.Optional(PagesTypes),
  column: ColumnTypes,
  order: Type.Union([Type.Literal('desc'), Type.Literal('asc')]),
})

export type GetNodesWithOldNodesResponse = Static<typeof GetNodesWithOldNodesResponse>
export const GetNodesWithOldNodesResponse = Type.Object({
  count: Type.Number(),
  data: Type.Array(
    Type.Object({
      id: Type.String({ format: 'uuid' }),
      domainId: Type.Union([Type.String({ format: 'uuid' }), Type.Null()]),
      type: Type.String(),
      editorVersion: Type.Union([Type.String(), Type.Null()]),
      name: Type.String(),
      description: Type.Union([Type.String(), Type.Null()]),
      slug: Type.String(),
      projectId: Type.Union([ProjectsSchema.properties.id, Type.Null()]),
      projectSlug: Type.Union([ProjectsSchema.properties.slug, Type.Null()]),
      domainName: Type.Union([Type.String(), Type.Null()]),
      funnelName: Type.Union([Type.String(), Type.Null()]),
      node: NodesSchema.properties.id,
    }),
  ),
})

export type UpdateOfferIdByPageIdBody = Static<typeof UpdateOfferIdByPageIdBody>
export const UpdateOfferIdByPageIdBody = Type.Object({
  offerId: Type.Union([NodesSchema.properties.offerId, Type.Null()]),
})
