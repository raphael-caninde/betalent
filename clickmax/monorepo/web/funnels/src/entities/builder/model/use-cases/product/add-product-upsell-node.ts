import { createTrafficEdge } from '@/entities/builder/lib/traffic-edge-helpers'
import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import type { PossibleNode } from '@/shared/model/node-contracts'
import type { Offer } from '@/shared/model/offer'
import { createProductUpsellEdge } from '../../../lib/product-edge-helpers.js'
import { createProductUpsellNode } from '../../../lib/product-node-helpers.js'

export class AddProductUpsellNode {
  execute({
    edges,
    nodes,
    offer,
    source,
    tags,
  }: AddProductUpsellNodeInput): AddProductUpsellNodeOutput {
    const node = createProductUpsellNode({
      data: { offerId: offer.id, tags },
      parent: source,
    })
    const edgePayload = {
      sourceId: source.id,
      targetId: node.id,
    }
    const edge =
      source.type === 'traffic'
        ? createTrafficEdge(edgePayload)
        : createProductUpsellEdge(edgePayload)

    const newEdges =
      source.type === 'product' && source.data.isMainFirstOffer
        ? nodes
            .filter((n) => n.type === 'product' && n.data.isFirstOffer)
            .map((n) =>
              createProductUpsellEdge({
                sourceId: n.id,
                targetId: node.id,
              }),
            )
        : []

    return {
      nodes: [...nodes, node],
      edges: [...edges, edge, ...newEdges],
    }
  }
}

export interface AddProductUpsellNodeInput {
  offer: Offer
  source: PossibleNode
  nodes: BuilderNodes
  edges: BuilderEdges
  tags: string[]
}

export interface AddProductUpsellNodeOutput {
  nodes: BuilderNodes
  edges: BuilderEdges
}
