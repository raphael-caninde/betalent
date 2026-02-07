import { expect, it } from 'vitest'
import { createRandomProductUpsellEdge } from '@/tests/product-test-helpers'
import { getAllEdgesDirectlyRelated } from './edge-helpers.js'

it('should get all edges related with given source', () => {
  const firstEdge = createRandomProductUpsellEdge({
    source: 'first-node',
    target: 'second-node',
  })
  const secondEdge = createRandomProductUpsellEdge({
    source: 'second-node',
    target: 'third-node',
  })
  const thirdEdge = createRandomProductUpsellEdge({
    source: 'second-node',
    target: 'forth-node',
  })
  const result = getAllEdgesDirectlyRelated('first-node', [firstEdge, secondEdge, thirdEdge])
  expect(result).toEqual([firstEdge, secondEdge, thirdEdge])
})
