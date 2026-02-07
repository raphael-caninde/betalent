import { expect, it } from 'vitest'
import type { ProductNode } from '@/shared/model/node-contracts'
import type { Product } from '../model/product-contracts.js'
import { getOffer, getOffers, getOffersFromNodes } from './product-helpers.js'

const products: Array<Product> = [
  {
    id: '1',
    name: 'Product 1',
    productType: 'internal',
    offers: [
      {
        id: '1',
        name: 'Offer 1',
        createdAt: '2024-01-01T00:00:00Z',
        currency: 'BRL',
        isMain: true,
        originalPrice: 0,
        type: 'community',
        hash: '1',
        status: 'approved',
        thumbnail: 'https://via.placeholder.com/150',
        isRecurrent: false,
        requiredAddress: false,
        incompleteReason: [],
      },
    ],
  },
]

it('should get offers from products list', () => {
  const result = getOffers(products)
  expect(result).toEqual(products[0]!.offers)
})

it('should get a specific offer from offers list', () => {
  const offers = getOffers(products)
  const result = getOffer(offers, '1')
  expect(result).toEqual(products[0]!.offers[0])
})

it('should get offers from nodes', () => {
  const nodes: Array<ProductNode> = [
    {
      data: { offerId: '1', isFirst: false, type: 'upsell' },
      id: '1',
      position: { x: 0, y: 0 },
      type: 'product',
    },
  ]
  const result = getOffersFromNodes(nodes)
  expect(result).toEqual(['1'])
})
