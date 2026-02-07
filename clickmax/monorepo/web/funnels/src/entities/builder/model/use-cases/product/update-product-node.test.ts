import { expect, it } from 'vitest'
import type { ProductNode } from '@/shared/model/node-contracts'
import { createRandomProductUpsellNode } from '@/tests/product-test-helpers'
import { UpdateProductNode } from './update-product-node.js'

it('should update product node', () => {
  const nodes = [createRandomProductUpsellNode()]
  const result = new UpdateProductNode().execute(
    nodes[0]!.id,
    {
      data: {
        offerId: 'offerId',
      },
    },
    nodes,
  )
  expect((result[0] as ProductNode).data.offerId).toBe('offerId')
})

it("should not update product node if it doesn't exist", () => {
  const nodes = [createRandomProductUpsellNode()]
  const result = new UpdateProductNode().execute(
    'non-existent-id',
    {
      data: {
        offerId: 'offerId',
      },
    },
    nodes,
  )
  expect(result).toBe(nodes)
})
