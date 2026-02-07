import { getAllEdgesDirectlyRelated } from '@/entities/builder/lib/edge-helpers'
import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import { getAllProductNodesRelated } from '../../../lib/product-node-helpers.js'

export class DeleteProductElements {
  execute(nodeId: string, nodes: BuilderNodes, edges: BuilderEdges) {
    const allNodesRelated = getAllProductNodesRelated(nodeId, nodes)
    const nodesResult = nodes.filter(
      (node) => !allNodesRelated.find((n) => n.id === node.id) && node.id !== nodeId,
    )
    const allEdgesRelated = getAllEdgesDirectlyRelated(nodeId, edges)
    const edgesResult = edges.filter((edge) => !allEdgesRelated.includes(edge))
    // remove edges that are not connected to any node
    const newEdges = edgesResult.filter((edge) =>
      nodesResult.find((node) => node.id === edge.target),
    )
    return {
      nodes: nodesResult,
      edges: newEdges,
    }
  }
}
