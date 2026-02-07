import { expect, it } from 'vitest'
import type { ProductEdge } from '@/shared/model/edge-contracts'
import {
  createRandomProductDownsellEdge,
  createRandomProductDownsellNode,
  createRandomProductUpsellEdge,
  createRandomProductUpsellNode,
} from '@/tests/product-test-helpers'
import { DeleteProductElements } from './delete-product-elements.js'

it('should delete upsell product elements', () => {
  const firstNode = createRandomProductUpsellNode()
  const secondNode = createRandomProductUpsellNode({ parentNode: firstNode.id })
  const thirdNode = createRandomProductUpsellNode({ parentNode: secondNode.id })
  const forthNode = createRandomProductUpsellNode({ parentNode: secondNode.id })
  const nodes = [firstNode, secondNode, thirdNode, forthNode]
  const firstEdge = createRandomProductUpsellEdge({
    source: firstNode.id,
    target: secondNode.id,
  })
  const secondEdge = createRandomProductUpsellEdge({
    source: secondNode.id,
    target: thirdNode.id,
  })
  const thirdEdge = createRandomProductUpsellEdge({
    source: thirdNode.id,
    target: forthNode.id,
  })
  const edges: Array<ProductEdge> = [firstEdge, secondEdge, thirdEdge]
  const result = new DeleteProductElements().execute(forthNode.id, nodes, edges)
  expect(result).toEqual({
    nodes: [firstNode, secondNode, thirdNode],
    edges: [firstEdge, secondEdge],
  })
})

it('should delete donwsell product elements', () => {
  const firstUpsellNode = createRandomProductUpsellNode()
  const secondUpsellNode = createRandomProductUpsellNode({
    parentNode: firstUpsellNode.id,
  })
  const firstDownsellNode = createRandomProductDownsellNode({
    parentNode: firstUpsellNode.id,
  })
  const nodes = [firstUpsellNode, secondUpsellNode, firstDownsellNode]
  const firstUpsellEdge = createRandomProductUpsellEdge({
    source: firstUpsellNode.id,
    target: secondUpsellNode.id,
  })
  const secondUpsellEdge = createRandomProductUpsellEdge({
    source: firstDownsellNode.id,
    target: secondUpsellNode.id,
  })
  const firstDownsellEdge = createRandomProductDownsellEdge({
    source: firstUpsellEdge.id,
    target: firstDownsellNode.id,
  })
  const edges: Array<ProductEdge> = [firstUpsellEdge, secondUpsellEdge, firstDownsellEdge]
  const result = new DeleteProductElements().execute(firstDownsellNode.id, nodes, edges)
  expect(result).toEqual({
    nodes: [firstUpsellNode, secondUpsellNode],
    edges: [firstUpsellEdge],
  })
})
