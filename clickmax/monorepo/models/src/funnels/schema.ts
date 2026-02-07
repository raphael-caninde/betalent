import { type Static, Type } from '@sinclair/typebox'
import type { Selectable } from 'kysely'
import { assertSchema, DateSchema, MakeEnum, Nullable, Uuid } from '../base/schema.js'
import type { Edges, Funnels, Nodes } from './types.js'
import { EdgeTypes, Handles, NodeTypes } from './types.js'

declare global {
  export namespace KyselyTypes {
    export type FunnelsEdgesConfigs = Static<typeof EdgesConfigsSchema>
    export type FunnelsNodesPosition = Static<typeof NodesPositionSchema>
  }
}

export const EdgesConfigsSchema = Type.Object({
  targetHandle: Type.String(),
  sourceHandle: Type.String(),
  isCheckoutConnected: Type.Optional(Type.Boolean()),
})

export const NodesPositionSchema = Type.Object({
  x: Type.Number(),
  y: Type.Number(),
})

export const NodeTypesSchema = MakeEnum(NodeTypes)
export const EdgeTypesSchema = MakeEnum(EdgeTypes)
export const NodeHandleSchema = MakeEnum(Handles)
export const EdgeDirectionSchema = MakeEnum(Handles)

assertSchema<typeof EdgesSchema, Selectable<Edges>>(true)
export const EdgesSchema = Type.Object({
  id: Uuid,
  fromNodeId: Type.String(),
  toNodeId: Type.String(),
  direction: Nullable(EdgeDirectionSchema),
  type: EdgeTypesSchema,
  configs: EdgesConfigsSchema,
  deletedAt: Nullable(DateSchema),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof FunnelsSchema, Selectable<Funnels>>(true)
export const FunnelsSchema = Type.Object({
  id: Uuid,
  ownerId: Type.String(),
  projectId: Type.String(),
  deletedAt: Nullable(DateSchema),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})

assertSchema<typeof NodesSchema, Selectable<Nodes>>(true)
export const NodesSchema = Type.Object({
  id: Uuid,
  funnelId: Type.String(),
  parentNodeId: Nullable(Type.String()),
  type: NodeTypesSchema,
  handle: Nullable(NodeHandleSchema),
  offerId: Nullable(Type.String()),
  pageId: Nullable(Type.String()),
  workflowId: Nullable(Type.String()),
  tagIds: Type.Array(Type.String()),
  conditionIds: Type.Array(Type.String()),
  position: NodesPositionSchema,
  start: Nullable(Type.Boolean()),
  isStartOffer: Nullable(Type.Boolean()),
  isMainStartOffer: Nullable(Type.Boolean()),
  isStartTraffic: Nullable(Type.Boolean()),
  isMainStartTraffic: Nullable(Type.Boolean()),
  deletedAt: Nullable(DateSchema),
  createdAt: DateSchema,
  updatedAt: DateSchema,
})
