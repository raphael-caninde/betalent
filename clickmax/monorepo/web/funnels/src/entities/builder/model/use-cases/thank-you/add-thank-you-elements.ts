import {
  createProductDownsellEdge,
  createProductUpsellEdge,
} from '@/entities/builder/lib/product-edge-helpers'
import { createThankYouNode } from '@/entities/builder/lib/thank-you-node-helpers'
import { createTrafficEdge } from '@/entities/builder/lib/traffic-edge-helpers'
import type { PossibleNode } from '@/shared/model/node-contracts'
import type { BuilderEdges, BuilderNodes } from '../../builder-store.js'

interface AddThankYouElementsInput {
  nodes: BuilderNodes
  edges: BuilderEdges
  pageId: string
  parent: PossibleNode
  isUpsell?: boolean
}

export class AddThankYouElements {
  execute({ nodes, edges, pageId, parent, isUpsell }: AddThankYouElementsInput): {
    nodes: BuilderNodes
    edges: BuilderEdges
  } {
    const fromProduct = parent.type === 'product'
    const position = (() => {
      if (fromProduct) {
        return isUpsell ? 'right' : 'bottom'
      }
      return 'right'
    })()
    const newNode = createThankYouNode({
      pageId,
      parent,
      position,
    })
    const edgePayload = {
      sourceId: parent.id,
      targetId: newNode.id,
    }
    const createEdgeHandler = (() => {
      if (fromProduct) {
        return isUpsell ? createProductUpsellEdge : createProductDownsellEdge
      }
      return createTrafficEdge
    })()

    const newEdge = createEdgeHandler(edgePayload)
    const offerEdge =
      parent.type === 'product' && parent.data.isMainFirstOffer
        ? nodes
            .filter((n) => n.type === 'product' && n.data.isFirstOffer)
            .map((n) =>
              createEdgeHandler({
                sourceId: n.id,
                targetId: newNode.id,
              }),
            )
        : []

    return {
      nodes: [...nodes, newNode],
      edges: [...edges, newEdge, ...offerEdge],
    }
  }
}
