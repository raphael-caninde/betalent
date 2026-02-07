import type { PossibleEdge } from '@/shared/model/edge-contracts'
import type { ConditionalNode, PossibleNode, ProductNode } from '@/shared/model/node-contracts'

import type { Product } from '../product-contracts.js'

export class GetAvaliabeOffersWithConditional {
  execute({
    products,
    nodes,
    currentNode,
    isUpsell,
    edges,
  }: {
    products: Array<Product>
    nodes: Array<PossibleNode>
    currentNode?: ProductNode
    isUpsell?: boolean
    edges: Array<PossibleEdge>
  }) {
    const productNodes = nodes.filter((node) => node.type === 'product') as ProductNode[]

    const conditionalNodes = nodes.filter(
      (node) => node.type === 'conditional',
    ) as ConditionalNode[]

    const conditionsIds = conditionalNodes.flatMap((node) => node.data.conditions)

    const previousOffers =
      currentNode && isUpsell !== undefined
        ? productNodes
            .filter((node) => {
              const isConnected = edges.some(
                (edge) => edge.source === node.id || edge.target === node.id,
              )
              const isFirstOrMainFirstOffer = node.data.isMainFirstOffer || node.data.isFirstOffer
              return isConnected || isFirstOrMainFirstOffer
            })
            .map((node) => node.data.offerId)
        : []

    const connectedCondionalNodes = productNodes
      .filter((node) =>
        edges.some(
          (edge) =>
            edge.source ===
              conditionalNodes.find((conditionalNode) => conditionalNode.id === edge.source)?.id &&
            edge.target === node.id,
        ),
      )
      .map((node) => node.data.offerId)

    return products.map((product) => {
      return {
        ...product,
        offers: product.offers.filter(
          (offer) =>
            previousOffers.includes(offer.id) &&
            !conditionsIds.includes(offer.id) &&
            !connectedCondionalNodes.includes(offer.id),
        ),
      }
    })
  }
}
