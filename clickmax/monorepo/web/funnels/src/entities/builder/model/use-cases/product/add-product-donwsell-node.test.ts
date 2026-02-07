import { expect, it } from 'vitest'
import type { ProductEdge } from '@/shared/model/edge-contracts'
import { createRandomOffer, createRandomProductUpsellNode } from '@/tests/product-test-helpers'
import { AddProductDownsellNode } from './add-product-downsell-node.js'

it('should add product downsell node', () => {
  const nodes = [createRandomProductUpsellNode()]
  const result = new AddProductDownsellNode().execute({
    edges: [],
    nodes,
    offer: createRandomOffer(),
    source: nodes[0]!,
    tags: [],
  })
  expect(result.nodes).toHaveLength(2)
  expect(result.edges).toHaveLength(1)
})

it('should add product downsell node with upsell edge', () => {
  const upsell1 = createRandomProductUpsellNode()
  const upsell2 = createRandomProductUpsellNode({
    parentNode: upsell1.id,
  })
  const edge: ProductEdge = {
    data: { isCheckoutConnected: false, type: 'upsell' },
    id: 'edgeId',
    source: upsell1.id,
    target: upsell2.id,
    sourceHandle: 'left',
    targetHandle: 'right',
    type: 'product',
  }
  const nodes = [upsell1, upsell2]
  const result = new AddProductDownsellNode().execute({
    edges: [edge],
    nodes,
    offer: createRandomOffer(),
    source: upsell1,
    tags: [],
  })
  expect(result.nodes).toHaveLength(3)
  expect(result.edges).toHaveLength(3)
})

it("should add product downsell node with upsell edge and don't add edge if upsell node is not found", () => {
  const upsell1 = createRandomProductUpsellNode()
  const upsell2 = createRandomProductUpsellNode({
    parentNode: upsell1.id,
  })
  const edge: ProductEdge = {
    data: { isCheckoutConnected: false, type: 'upsell' },
    id: 'edgeId',
    source: upsell1.id,
    target: upsell2.id,
    sourceHandle: 'left',
    targetHandle: 'right',
    type: 'product',
  }
  const nodes = [upsell1, upsell2]
  const result = new AddProductDownsellNode().execute({
    edges: [edge],
    nodes,
    offer: createRandomOffer(),
    source: upsell2,
    tags: [],
  })
  expect(result.nodes).toHaveLength(3)
  expect(result.edges).toHaveLength(2)
})
