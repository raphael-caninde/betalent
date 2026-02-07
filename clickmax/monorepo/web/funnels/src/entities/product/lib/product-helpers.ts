import type { ProductNode } from '@/shared/model/node-contracts'
import type { Offer } from '@/shared/model/offer'
import type { Product } from '../model/product-contracts.js'

export function getOffers(products: Array<Product>) {
  return products.flatMap(({ offers }) => offers)
}

export function getProductByOffer(products: Array<Product>, offerId: string) {
  return products.find((product) => product.offers.some((offer) => offer.id === offerId))
}

export function getOffer(offers: Array<Offer>, id: string) {
  return offers.find((offer) => offer.id === id)
}

export function getOffersFromNodes(nodes: Array<ProductNode>) {
  return nodes.map((node) => node.data.offerId)
}

export function getOffersFromIds(offers: Array<Offer>, ids: Array<string>) {
  return offers.filter((offer) => ids.includes(offer.id))
}
