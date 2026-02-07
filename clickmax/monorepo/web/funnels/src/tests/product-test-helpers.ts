import { faker } from '@faker-js/faker'
import type { Product } from '@/entities/product/model/product-contracts'
import type { Currency } from '@/shared/lib/constants'
import type { ProductEdge } from '@/shared/model/edge-contracts'
import type { ProductNode } from '@/shared/model/node-contracts'
import { type Offer, offerTypes } from '@/shared/model/offer'

const price = +faker.finance.amount() * 100

export function createRandomProduct(args?: { offersLength: number }): Product {
  return {
    id: faker.string.uuid(),
    name: faker.commerce.productName(),
    productType: 'internal',
    offers: Array.from({ length: args?.offersLength || Math.floor(Math.random() * 12) + 1 }, () =>
      createRandomOffer(),
    ),
  }
}

export function createRandomOffer(): Offer {
  return {
    id: faker.string.uuid(),
    currency: faker.finance.currencyCode() as Currency,
    name: faker.commerce.productName(),
    originalPrice: price,
    type: faker.helpers.arrayElement(offerTypes),
    isMain: faker.datatype.boolean(),
    createdAt: faker.date.anytime().toISOString(),
    hash: '1',
    status: 'approved',
    thumbnail: 'https://via.placeholder.com/150',
    isRecurrent: faker.datatype.boolean(),
    incompleteReason: [],
    requiredAddress: false,
  }
}

export function createRandomProductUpsellEdge(args?: {
  source: string
  target: string
}): ProductEdge {
  return {
    id: faker.string.uuid(),
    data: {
      isCheckoutConnected: faker.datatype.boolean(),
      type: 'upsell',
    },
    source: args?.source || faker.string.uuid(),
    target: args?.target || faker.string.uuid(),
    sourceHandle: faker.helpers.arrayElement(['1', '2']),
    targetHandle: faker.helpers.arrayElement(['1', '2']),
    type: 'product',
  }
}

export function createRandomProductDownsellEdge(args?: {
  source: string
  target: string
}): ProductEdge {
  return {
    id: faker.string.uuid(),
    data: {
      isCheckoutConnected: faker.datatype.boolean(),
      type: 'downsell',
    },
    source: args?.source || faker.string.uuid(),
    target: args?.target || faker.string.uuid(),
    sourceHandle: faker.helpers.arrayElement(['1', '2']),
    targetHandle: faker.helpers.arrayElement(['1', '2']),
    type: 'product',
  }
}

export function createRandomProductUpsellNode(args?: { parentNode?: string }): ProductNode {
  return {
    id: faker.string.uuid(),
    data: {
      offerId: faker.string.uuid(),
      parentNode: args?.parentNode,
      type: 'downsell',
      isFirst: false,
    },
    position: {
      x: faker.number.int(),
      y: 0,
    },
    type: 'product',
  }
}

export function createRandomProductDownsellNode(args?: { parentNode?: string }): ProductNode {
  return {
    id: faker.string.uuid(),
    data: {
      offerId: faker.string.uuid(),
      parentNode: args?.parentNode,
      type: 'downsell',
      isFirst: false,
    },
    position: {
      x: faker.number.int(),
      y: faker.number.int({ min: 1 }),
    },
    type: 'product',
  }
}
