import { UsersSchema } from '@clickmax/models/api'
import { EdgesSchema, NodesSchema } from '@clickmax/models/funnels'
import { type Static, Type } from '@sinclair/typebox'
import { CreateEdge, CreateFunnel, CreateNode } from '../funnels/models.js'

export type ProductNodeData = Static<typeof ProductNodeData>
export const ProductNodeData = Type.Object({
  type: Type.Union([Type.Literal('upsell'), Type.Literal('downsell')]),
  offerId: Type.Optional(NodesSchema.properties.offerId),
  pageId: Type.Optional(NodesSchema.properties.pageId),
  workflowId: Type.Optional(NodesSchema.properties.workflowId),
  parentNode: Type.Optional(NodesSchema.properties.id),
  isFirst: NodesSchema.properties.start,
  isFirstOffer: NodesSchema.properties.isStartOffer,
  isMainFirstOffer: NodesSchema.properties.isMainStartOffer,
  tags: Type.Optional(NodesSchema.properties.tagIds),
})

export type ProductNode = Static<typeof ProductNode>
export const ProductNode = Type.Object({
  data: ProductNodeData,
  type: Type.Literal('product'),
})

export type ThankYouNodeData = Static<typeof ThankYouNodeData>
export const ThankYouNodeData = Type.Object({
  pageId: NodesSchema.properties.pageId,
  workflowId: Type.Optional(NodesSchema.properties.workflowId),
  parentNode: NodesSchema.properties.id,
  tags: Type.Optional(NodesSchema.properties.tagIds),
})

export type ThankYouNode = Static<typeof ThankYouNode>
export const ThankYouNode = Type.Object({
  data: ThankYouNodeData,
  type: Type.Literal('thankyou'),
})

export type TrafficNodeData = Static<typeof TrafficNodeData>
export const TrafficNodeData = Type.Object({
  pageId: NodesSchema.properties.pageId,
  workflowId: Type.Optional(NodesSchema.properties.workflowId),
  parentNode: Type.Optional(NodesSchema.properties.id),
  isFirst: NodesSchema.properties.start,
  isFirstTraffic: NodesSchema.properties.isStartTraffic,
  isMainFirstTraffic: NodesSchema.properties.isMainStartTraffic,
  tags: Type.Optional(NodesSchema.properties.tagIds),
})

export type TrafficNode = Static<typeof TrafficNode>
export const TrafficNode = Type.Object({
  data: TrafficNodeData,
  type: Type.Literal('traffic'),
})

export type ConditionalNodeData = Static<typeof ConditionalNodeData>
export const ConditionalNodeData = Type.Object({
  parentNode: NodesSchema.properties.id,
  conditions: Type.Optional(NodesSchema.properties.conditionIds),
})

export type ConditionalNode = Static<typeof ConditionalNode>
export const ConditionalNode = Type.Object({
  data: ConditionalNodeData,
  type: Type.Literal('conditional'),
})

export type NodeData = Static<typeof NodeData>
export const NodeData = Type.Union([ProductNode, ThankYouNode, TrafficNode, ConditionalNode])

export type Nodes = Static<typeof Nodes>
export const Nodes = Type.Array(
  Type.Intersect([
    Type.Object({
      id: NodesSchema.properties.id,
      position: NodesSchema.properties.position,
    }),
    NodeData,
  ]),
)

export type FunnelStructure = Static<typeof FunnelStructure>
export const FunnelStructure = Type.Object({
  nodes: Nodes,
  edges: Type.Array(
    Type.Intersect([
      Type.Object({
        id: EdgesSchema.properties.id,
        source: NodesSchema.properties.id,
        target: NodesSchema.properties.id,
        targetHandle: EdgesSchema.properties.configs.properties.targetHandle,
        sourceHandle: EdgesSchema.properties.configs.properties.sourceHandle,
      }),
      Type.Union([
        Type.Object({
          data: Type.Object({
            type: Type.Union([Type.Literal('upsell'), Type.Literal('downsell')]),
            isCheckoutConnected: EdgesSchema.properties.configs.properties.isCheckoutConnected,
          }),
          type: Type.Literal('product'),
        }),
        Type.Object({
          data: Type.Object({}),
          type: Type.Literal('traffic'),
        }),
        Type.Object({
          data: Type.Object({
            type: Type.Union([Type.Literal('truthy'), Type.Literal('falsy')]),
          }),
          type: Type.Literal('conditional'),
        }),
      ]),
    ]),
  ),
})

export type FunnelAnalyticsStructure = Static<typeof FunnelAnalyticsStructure>
export const FunnelAnalyticsStructure = Type.Object({
  nodes: Type.Array(
    Type.Object({
      id: NodesSchema.properties.id,
      type: Type.String(),
    }),
  ),
  edges: Type.Array(
    Type.Object({
      source: NodesSchema.properties.id,
      target: Type.Optional(NodesSchema.properties.id),
      sourceSlug: Type.Optional(Type.String()),
      targetSlug: Type.Optional(Type.String()),
      sourcePageId: Type.Optional(Type.String()),
      targetPageId: Type.Optional(Type.String()),
    }),
  ),
  pages: Type.Array(
    Type.Object({
      id: Type.String(),
      slug: Type.String(),
      type: Type.String(),
      funnelNodeId: Type.String(),
    }),
  ),
})

export type DuplicateFunnel = Static<typeof DuplicateFunnel>
export const DuplicateFunnel = Type.Object({
  funnel: CreateFunnel,
  nodes: Type.Array(CreateNode),
  edges: Type.Array(CreateEdge),
})

export type DuplicateFunnelInternal = Static<typeof DuplicateFunnelInternal>
export const DuplicateFunnelInternal = Type.Object({
  ...DuplicateFunnel.properties,
  affiliateId: UsersSchema.properties.id,
})

export type TriggerStepPageAccessed = Static<typeof TriggerStepPageAccessed>
export const TriggerStepPageAccessed = Type.Object({
  id: Type.String({ format: 'uuid' }),
  type: Type.Literal('trigger'),
  meta: Type.Object({
    position: Type.Object({
      x: Type.Number(),
      y: Type.Number(),
    }),
  }),
  input: Type.Object({
    type: Type.Literal('event'),
  }),
  triggerEvent: Type.Literal('page-server.page.access.v1'),
  triggerEventMatch: Type.Object({
    projectId: Type.String(),
    pageId: Type.String(),
  }),
})

export type Workflow = Static<typeof Workflow>
export const Workflow = Type.Object({
  id: Type.String({ format: 'uuid' }),
  name: Type.String(),
  mode: Type.Optional(Type.String()),
  category: Type.Optional(Type.String()),
  icon: Type.String(),
  goal: Type.String(),
  useCases: Type.String(),
  projectId: Type.String({ format: 'uuid' }),
  ownerId: Type.String({ format: 'uuid' }),
  scheduledJobId: Type.String({ format: 'uuid' }),
  startStepId: Type.Union([Type.String({ format: 'uuid' }), Type.Null()]),
  steps: Type.Array(Type.Any()),
  createdAt: Type.String({ format: 'date-time' }),
  updatedAt: Type.String({ format: 'date-time' }),
})
