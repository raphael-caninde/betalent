import { expect, it } from 'vitest'
import type { ProductEdge } from '@/shared/model/edge-contracts'
import { createRandomProductUpsellEdge } from '@/tests/product-test-helpers'
import { UpdateProductEdge } from './update-product-edge.js'

it('should update product edge', () => {
  const edges = [createRandomProductUpsellEdge()]
  const result = new UpdateProductEdge().execute(
    edges[0]!.id,
    {
      data: {
        isCheckoutConnected: !edges[0]?.data?.isCheckoutConnected,
      },
    },
    edges,
  )
  expect((result[0] as ProductEdge).data?.isCheckoutConnected).toBe(
    !edges[0]?.data?.isCheckoutConnected,
  )
})

it("should not update product edge if it doesn't exist", () => {
  const edges = [createRandomProductUpsellEdge()]
  const result = new UpdateProductEdge().execute(
    'non-existent-id',
    {
      data: {
        isCheckoutConnected: !edges[0]?.data?.isCheckoutConnected,
      },
    },
    edges,
  )
  expect(result).toBe(edges)
})
