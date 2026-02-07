import { expect, it } from 'vitest'
import { createRandomOffer, createRandomProductUpsellNode } from '@/tests/product-test-helpers'
import { AddProductUpsellNode } from './add-product-upsell-node.js'

it('should add product upsell node', () => {
  const nodes = [createRandomProductUpsellNode()]
  const result = new AddProductUpsellNode().execute({
    edges: [],
    nodes,
    offer: createRandomOffer(),
    source: nodes[0]!,
    tags: [],
  })
  expect(result.nodes).toHaveLength(2)
  expect(result.edges).toHaveLength(1)
})
