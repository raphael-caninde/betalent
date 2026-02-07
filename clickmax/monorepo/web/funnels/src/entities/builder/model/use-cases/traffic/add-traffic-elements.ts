import { createTrafficEdge } from '@/entities/builder/lib/traffic-edge-helpers'
import { createTrafficNode } from '@/entities/builder/lib/traffic-node-helpers'
import type { PossibleNode } from '@/shared/model/node-contracts'
import type { BuilderEdges, BuilderNodes } from '../../builder-store.js'

interface AddTrafficElementsInput {
  nodes: BuilderNodes
  edges: BuilderEdges
  pageId: string
  parent: PossibleNode
}

export class AddTrafficElements {
  execute({ nodes, edges, pageId, parent }: AddTrafficElementsInput): {
    nodes: BuilderNodes
    edges: BuilderEdges
  } {
    const newNode = createTrafficNode({
      pageId,
      parent,
    })
    const edgePayload = {
      sourceId: parent.id,
      targetId: newNode.id,
    }
    const newEdge = createTrafficEdge(edgePayload)

    const startTrafficEdge =
      parent && parent.type === 'traffic' && parent.data.isMainFirstTraffic
        ? nodes
            .filter((n) => n.type === 'traffic' && n.data.isFirstTraffic)
            .map((n) => createTrafficEdge({ sourceId: n.id, targetId: newNode.id }))
        : []

    return {
      nodes: [...nodes, newNode],
      edges: [...edges, newEdge, ...startTrafficEdge],
    }
  }
}
