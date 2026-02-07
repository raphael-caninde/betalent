import { EdgesSchema } from '@clickmax/models/funnels'
import { type Static, Type } from '@sinclair/typebox'

export type ListEdges = Static<typeof ListEdges>
export const ListEdges = Type.Array(
  Type.Object({
    id: EdgesSchema.properties.id,
    fromNodeId: EdgesSchema.properties.fromNodeId,
    toNodeId: EdgesSchema.properties.toNodeId,
    type: EdgesSchema.properties.type,
    direction: Type.Optional(EdgesSchema.properties.direction),
    configs: EdgesSchema.properties.configs,
    createdAt: EdgesSchema.properties.createdAt,
    updatedAt: EdgesSchema.properties.updatedAt,
    deletedAt: EdgesSchema.properties.deletedAt,
  }),
)
