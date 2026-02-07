import type { ProductEdge } from '@/shared/model/edge-contracts'
import type { ProductNode } from '@/shared/model/node-contracts'
import type { ConditionalOffer } from '@/shared/model/offer'
import type { Product } from '../product-contracts.js'

export class GetProductsWithRespectiveAvailableOffers {
  execute({
    products,
    nodes,
    currentNode,
    isUpsell,

    edges,
    selectedConditionalOffers,
    currentStep,
  }: {
    products: Array<Product>
    nodes: Array<ProductNode>
    currentNode?: ProductNode
    isUpsell?: boolean
    edges: Array<ProductEdge>
    selectedConditionalOffers?: Array<ConditionalOffer[]>
    currentStep?: number
  }) {
    const firstOfferIds = nodes
      .filter((node) => node.data.isFirstOffer || node.data.isMainFirstOffer)
      .map((node) => node.data.offerId)

    const mainFirstOfferNode = nodes.find((node) => node.data.isMainFirstOffer)

    const connectedNodes = mainFirstOfferNode
      ? edges
          .filter((edge) => edge.source === mainFirstOfferNode.id)
          .map((edge) => nodes.find((node) => node.id === edge.target))
      : []

    const isFirstOrMainFirstOffer =
      currentNode?.data.isFirstOffer || currentNode?.data.isMainFirstOffer

    const connectedNodesOnInitOffer = isFirstOrMainFirstOffer
      ? nodes.filter((node) => {
          if (node.data.isFirstOffer || node.data.isMainFirstOffer) return false
          return node
        })
      : []

    const currentOfferId = currentNode?.data.offerId
    const previousOffers = currentNode
      ? nodes
          .filter((node) => {
            if (isUpsell === undefined) return false
            // TODO: melhorar verificação. se o usuário mover os nodes alterando as ordens, essa lógica aqui quebra.
            if (isUpsell) {
              return currentNode.position.x >= node.position.x
            }
            if (currentNode.position.x === node.position.x) {
              return currentNode.position.y >= node.position.y
            }
            return currentNode.position.x !== node.position.x
          })
          .map((node) => node.data.offerId)
      : []
    const allPreviousSelectedOffers = selectedConditionalOffers
      ? selectedConditionalOffers
          .slice(0, currentStep)
          .flat()
          .map((offer) => offer.id)
      : []
    return products.map((product) => {
      return {
        ...product,
        offers: product.offers
          .filter((offer) => !previousOffers.includes(offer.id))
          .filter((offer) => offer.id !== currentOfferId)
          .filter((offer) => (isFirstOrMainFirstOffer ? !firstOfferIds.includes(offer.id) : true))
          .filter((offer) =>
            isFirstOrMainFirstOffer
              ? !connectedNodes.some((n) => n?.data.offerId === offer.id)
              : true,
          )
          .filter((offer) =>
            isFirstOrMainFirstOffer
              ? !connectedNodesOnInitOffer.some((n) => n?.data.offerId === offer.id)
              : true,
          )
          .filter((offer) => !allPreviousSelectedOffers.includes(offer.id)),
      }
    })
  }
}
