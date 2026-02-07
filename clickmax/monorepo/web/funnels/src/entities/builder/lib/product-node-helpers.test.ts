import { expect, it } from 'vitest'
import type { ProductEdge } from '@/shared/model/edge-contracts'
import type { ProductNode, ProductNodeData } from '@/shared/model/node-contracts'
import { createRandomProductUpsellNode } from '@/tests/product-test-helpers'
import {
  createFirstProductNode,
  createProductDownsellNode,
  createProductUpsellNode,
  getAllProductNodesRelated,
  getNextProductUpsellNode,
} from './product-node-helpers.js'

it('should get next product upsell node', () => {
  const nodeId = '1'
  const nodes: ProductNode[] = [
    {
      id: '1',
      position: { x: 0, y: 0 },
      data: { offerId: '1', isFirst: true, type: 'upsell' },
      type: 'product',
      selectable: false,
    },
    {
      id: '2',
      position: { x: 0, y: 0 },
      data: { offerId: '1', isFirst: false, type: 'upsell' },
      type: 'product',
      selectable: false,
    },
  ]
  const edges: ProductEdge[] = [
    {
      id: '1',
      source: '1',
      target: '2',
      data: { type: 'upsell', isCheckoutConnected: false },
      sourceHandle: '',
      targetHandle: '',
      type: 'product',
    },
  ]
  const result = getNextProductUpsellNode(nodeId, nodes, edges)
  expect(result).toEqual(nodes[1])
})

it("should return undefined when don't find next product upsell node", () => {
  const nodeId = '1'
  const nodes: ProductNode[] = []
  const edges: ProductEdge[] = []
  const result = getNextProductUpsellNode(nodeId, nodes, edges)
  expect(result).toBeUndefined()
})

it('should create product upsell node', () => {
  const parent: ProductNode = {
    data: { offerId: '1', isFirst: true, type: 'upsell' },
    id: '1',
    position: { x: 0, y: 0 },
    type: 'product',
  }
  const result = createProductUpsellNode({
    parent,
    data: { offerId: '2' },
  })
  expect(result).toEqual({
    id: expect.any(String),
    data: { offerId: '2', isEnd: false },
    position: {
      x: parent.position.x + 343 + 218,
      y: 0,
    },
    parentNode: parent.id,
    type: 'product',
    selectable: false,
  })
})

it('should create product upsell node with relative position', () => {
  const parent: ProductNode = {
    data: { offerId: '1', isFirst: true, type: 'upsell' },
    id: '1',
    position: { x: 100, y: 0 },
    type: 'product',
  }
  const result = createProductUpsellNode({
    parent,
    data: { offerId: '2' },
  })
  expect(result).toEqual({
    id: expect.any(String),
    data: { offerId: '2', isEnd: false },
    position: {
      x: parent.position.x,
      y: 0,
    },
    parentNode: parent.id,
    type: 'product',
    selectable: false,
  })
})

it('should create product downsell node', () => {
  const parentYPosition = 0
  const nodeHeight = 139
  const nodeOffsetsY = 220
  const parent: ProductNode = {
    id: '1',
    position: { x: 0, y: parentYPosition },
    data: { offerId: '1', isFirst: true, type: 'upsell' },
    type: 'product',
    selectable: false,
  }
  const data: ProductNodeData = {
    offerId: '2',

    isFirst: false,
    type: 'upsell',
  }
  const result = createProductDownsellNode({ parent, data })
  expect(result).toEqual({
    id: expect.any(String),
    data,
    position: {
      x: 0,
      y: parentYPosition + nodeHeight + nodeOffsetsY,
    },
    parentNode: parent.id,
    type: 'product',
    selectable: false,
  })
})

it('should create the downsell node of the product mirroring the y position of the parent when it is different from 0', () => {
  const parent: ProductNode = {
    id: '1',
    position: { x: 0, y: 500 },
    data: { offerId: '1', isFirst: false, type: 'upsell' },
    type: 'product',
    selectable: false,
  }
  const data: ProductNodeData = {
    offerId: '2',

    isFirst: false,
    type: 'upsell',
  }
  const result = createProductDownsellNode({ parent, data })
  expect(result).toEqual({
    id: expect.any(String),
    data,
    position: {
      x: 0,
      y: parent.position.y,
    },
    parentNode: parent.id,
    type: 'product',
    selectable: false,
  })
})

it('should create first product node', () => {
  const data = { offerId: '1', isEnd: false }
  const result = createFirstProductNode(data)
  expect(result).toEqual({
    id: expect.any(String),
    data,
    position: { x: 0, y: 0 },
    type: 'product',
    selectable: false,
  })
})

it('should get all product nodes related with given product node', () => {
  const firstNode = createRandomProductUpsellNode()
  const secondNode = createRandomProductUpsellNode({ parentNode: firstNode.id })
  const thirdNode = createRandomProductUpsellNode({ parentNode: secondNode.id })
  const forthNode = createRandomProductUpsellNode({ parentNode: secondNode.id })

  const result = getAllProductNodesRelated(firstNode.id, [
    firstNode,
    secondNode,
    thirdNode,
    forthNode,
  ])

  expect(result).toEqual([secondNode, thirdNode, forthNode])
})
