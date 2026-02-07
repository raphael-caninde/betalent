import { EdgesSchema, FunnelsSchema, NodesSchema } from '@clickmax/models/funnels'
import { type Static, Type } from '@sinclair/typebox'

export type CreateFunnel = Static<typeof CreateFunnel>
export const CreateFunnel = Type.Pick(FunnelsSchema, ['id', 'projectId'])

export type CreateNode = Static<typeof CreateNode>
export const CreateNode = Type.Pick(NodesSchema, [
  'id',
  'funnelId',
  'parentNodeId',
  'tagIds',
  'conditionIds',
  'offerId',
  'workflowId',
  'type',
  'handle',
  'position',
])

export type CreateEdge = Static<typeof CreateEdge>
export const CreateEdge = Type.Pick(EdgesSchema, [
  'id',
  'fromNodeId',
  'toNodeId',
  'type',
  'direction',
  'configs',
])
