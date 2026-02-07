import { createProductUpsellEdge } from '@/entities/builder/lib/product-edge-helpers'
import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import type { ProductNode } from '@/shared/model/node-contracts'
import type { Offer } from '@/shared/model/offer'

import { creatFirstOfferProductNode } from '../../../lib/product-node-helpers.js'

export class AddFirstOfferProductNode {
  execute({
    nodes,
    offer,
    source,
    tags,
    totalNodes,
    edges,
  }: AddFirstOfferProductNodeInput): AddFirstOfferProductNodeOutput {
    const node = creatFirstOfferProductNode({
      data: { offerId: offer.id, tags },
      parent: source,
      totalNodes,
    })

    const mainFirstOfferProductEdge = edges.find((edge) =>
      nodes.some((n) => n.type === 'product' && n.id === edge.source && n.data.isMainFirstOffer),
    )

    const newEdge = mainFirstOfferProductEdge
      ? [
          createProductUpsellEdge({
            sourceId: node.id,
            targetId: mainFirstOfferProductEdge.target,
          }),
        ]
      : []

    return {
      nodes: [...nodes, node],
      edges: [...edges, ...newEdge],
    }
  }
}

interface AddFirstOfferProductNodeInput {
  offer: Offer
  source: ProductNode
  tags: string[]
  nodes: BuilderNodes
  edges: BuilderEdges
  totalNodes: number
}

interface AddFirstOfferProductNodeOutput {
  nodes: BuilderNodes
  edges: BuilderEdges
}
