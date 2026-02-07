import { createTrafficEdge } from '@/entities/builder/lib/traffic-edge-helpers'
import type { PossibleNode, ProductNode } from '@/shared/model/node-contracts'
import { createProductUpsellEdge } from '../../../lib/product-edge-helpers.js'
import { createMainFirstStartOfferProductNode } from '../../../lib/product-node-helpers.js'
import type { BuilderEdges, BuilderNodes } from '../../builder-store.js'

export class AddMainFirstOfferProductNode {
  execute(
    nodes: BuilderNodes,
    edges: BuilderEdges,
    offerId: string,
    tags: string[],
    isFirstNode: boolean,
    source: PossibleNode,
  ) {
    const node = createMainFirstStartOfferProductNode(
      { offerId, tags },
      isFirstNode,
      source as ProductNode,
    )

    const newEdge = source
      ? [
          createProductUpsellEdge({
            sourceId: source.id,
            targetId: node.id,
          }),
        ]
      : []

    const newTrafficEdges =
      source && source.type === 'traffic' && source.data.isMainFirstTraffic
        ? nodes
            .filter((n) => n.type === 'traffic' && n.data.isFirstTraffic)
            .map((n) => createTrafficEdge({ sourceId: n.id, targetId: node.id }))
        : []

    const newEdges = !isFirstNode ? [...edges, ...newEdge, ...newTrafficEdges] : newEdge
    const newNodes = !isFirstNode ? [...nodes, node] : [node]

    return {
      nodes: newNodes,
      edges: [...newEdges],
    }
  }
}
