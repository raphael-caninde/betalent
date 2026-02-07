import { createTrafficEdge } from '@/entities/builder/lib/traffic-edge-helpers'
import { createStartTrafficNode } from '@/entities/builder/lib/traffic-node-helpers'
import type { PossibleNode } from '@/shared/model/node-contracts'
import type { BuilderEdges, BuilderNodes } from '../../builder-store.js'

interface AddFirstStartTrafficElementsInput {
  nodes: BuilderNodes
  edges: BuilderEdges
  pageId: string
  parent: PossibleNode
  totalNodes: number
}

export class AddFirstStartTrafficNode {
  execute({ nodes, edges, pageId, parent, totalNodes }: AddFirstStartTrafficElementsInput): {
    nodes: BuilderNodes
    edges: BuilderEdges
  } {
    const newNode = createStartTrafficNode(
      {
        pageId,
      },
      totalNodes,
      parent,
    )

    const mainFirstTrafficEdge = edges.find((edge) =>
      nodes.some(
        (node) =>
          node.type === 'traffic' && node.id === edge.source && node.data.isMainFirstTraffic,
      ),
    )

    const newEdge = mainFirstTrafficEdge
      ? [
          createTrafficEdge({
            sourceId: newNode.id,
            targetId: mainFirstTrafficEdge.target,
          }),
        ]
      : []

    return {
      nodes: [...nodes, newNode],
      edges: [...edges, ...newEdge],
    }
  }
}
