import { expect, it } from 'vitest'
import { createRandomProduct } from '@/tests/product-test-helpers'
import { GetProductsWithRespectiveAvailableOffers } from './get-products-with-respective-available-offers.js'

it('should get products with respective available offers', () => {
  const products = [createRandomProduct({ offersLength: 1 }), createRandomProduct()]
  const result = new GetProductsWithRespectiveAvailableOffers().execute({
    isUpsell: true,
    nodes: [],
    products,
    edges: [],
  })
  expect(result[0]!.offers.length).toBe(0)
})
