import { expect, it } from 'vitest'
import { createProductUpsellEdge, getEdgeProductStatus } from './product-edge-helpers.js'

it('should get downsell edge product status', () => {
  const result = getEdgeProductStatus({
    type: 'downsell',
    isCheckoutConnected: false,
    productType: 'external',
  })

  expect(result).toBe('downsell')
})

it('should get upsell edge product status', () => {
  const result = getEdgeProductStatus({
    type: 'upsell',
    isCheckoutConnected: true,
    productType: 'external',
  })

  expect(result).toBe('upsell')
})

it('should get disconnected edge product status', () => {
  const result = getEdgeProductStatus({
    type: 'upsell',
    isCheckoutConnected: false,
    productType: 'external',
  })

  expect(result).toBe('disconnected')
})

it('should create product upsell edge', () => {
  const result = createProductUpsellEdge({
    sourceId: 'sourceId',
    targetId: 'targetId',
  })

  expect(result).toEqual({
    id: expect.any(String),
    source: 'sourceId',
    sourceHandle: 'right',
    targetHandle: 'left',
    target: 'targetId',
    data: {
      type: 'upsell',
      isCheckoutConnected: false,
    },
    type: 'product',
  })
})

it('should create product upsell edge from downsell', () => {
  const result = createProductUpsellEdge({
    sourceId: 'sourceId',
    targetId: 'targetId',
    fromDownsell: true,
  })
  expect(result).toEqual({
    id: expect.any(String),
    source: 'sourceId',
    target: 'targetId',
    sourceHandle: 'right',
    targetHandle: 'left-2',
    data: {
      type: 'upsell',
      isCheckoutConnected: false,
    },
    type: 'product',
  })
})
