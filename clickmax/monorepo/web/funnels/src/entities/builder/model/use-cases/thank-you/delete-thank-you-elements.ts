import { getAllEdgesDirectlyRelated } from '@/entities/builder/lib/edge-helpers'
import type { BuilderEdges, BuilderNodes } from '../../builder-store.js'

interface DeleteThankYouElementsInput {
  nodes: BuilderNodes
  edges: BuilderEdges
  nodeId: string
}

export class DeleteThankYouElements {
  execute({ nodes, edges, nodeId }: DeleteThankYouElementsInput): {
    nodes: BuilderNodes
    edges: BuilderEdges
  } {
    const updatedNodes = nodes.filter((node) => node.id !== nodeId)
    const allEdgesRelated = getAllEdgesDirectlyRelated(nodeId, edges)
    const updatedEdges = edges.filter((edge) => !allEdgesRelated.includes(edge))
    return {
      nodes: updatedNodes,
      edges: updatedEdges,
    }
  }
}
