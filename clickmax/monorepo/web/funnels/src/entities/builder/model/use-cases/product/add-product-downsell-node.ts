import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import type { ProductNode } from '@/shared/model/node-contracts'
import type { Offer } from '@/shared/model/offer'
import { createProductDownsellEdge } from '../../../lib/product-edge-helpers.js'
import { createProductDownsellNode } from '../../../lib/product-node-helpers.js'

export class AddProductDownsellNode {
  execute({
    edges,
    nodes,
    offer,
    source,
    tags,
  }: AddProductDownsellNodeInput): AddProductDownsellNodeOutput {
    const node = createProductDownsellNode({
      data: { offerId: offer.id, tags },
      parent: source,
    })
    const downsellEdge = createProductDownsellEdge({
      sourceId: source.id,
      targetId: node.id,
    })
    return {
      nodes: [...nodes, node],
      edges: [...edges, downsellEdge],
    }
  }
}

interface AddProductDownsellNodeInput {
  offer: Offer
  source: ProductNode
  tags: string[]
  nodes: BuilderNodes
  edges: BuilderEdges
}

interface AddProductDownsellNodeOutput {
  nodes: BuilderNodes
  edges: BuilderEdges
}
