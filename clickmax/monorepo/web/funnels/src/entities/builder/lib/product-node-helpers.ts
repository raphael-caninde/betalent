// TODO: avaliar se compensa mover para uma classe

import type { XYPosition } from 'reactflow'
import { getNode } from '@/entities/builder/lib/node-helpers'
import type { BuilderNodes } from '@/entities/builder/model/builder-store'
import { uuid } from '@/shared/lib/uuid'
import type { ProductEdge } from '@/shared/model/edge-contracts'
import type { ConditionalNode, ProductNode } from '@/shared/model/node-contracts'
import type { CreateProductNodeBase, CreateProductNodeData } from '../model/builder-contracts.js'
import { nodeHeight, nodeOffsets, nodeWidth, productNodeBase } from './builder-constants.js'
import { calculateAdjustedY } from './builder-helper.js'

export function getNextProductUpsellNode(
  nodeId: string,
  nodes: Array<ProductNode>,
  edges: Array<ProductEdge>,
) {
  const sourceEdge = edges.find((edge) => edge.source === nodeId && edge.data?.type === 'upsell')
  if (sourceEdge?.target) {
    return getNode(nodes, sourceEdge.target)
  }
  return undefined
}

export function createProductUpsellNode({ parent, data }: CreateProductNodeBase): ProductNode {
  const position: XYPosition = {
    x: parent.position.x + nodeWidth + nodeOffsets.x,
    y: parent.position.y,
  }
  return {
    data: {
      ...data,
      parentNode: parent.id,
      type: 'upsell',
      isFirst: false,
    },
    id: uuid(),
    position,
    style: { width: 322, height: 382 },
    ...productNodeBase,
  }
}
export function createProductConditionalUpsellNode({
  parent,
  data,
  conditions,
  isUpsell,
}: CreateProductNodeBase & {
  conditions: Array<string>
  isUpsell: boolean
}): ProductNode {
  const adjustmentPerCondition = 40
  const baseConfig = isUpsell
    ? { baseY: 20, adjustmentPerCondition }
    : { baseY: 352, adjustmentPerCondition }
  const numberOfConditions = conditions.length
  const adjustedY = calculateAdjustedY({
    baseY: baseConfig.baseY,
    adjustmentPerCondition: baseConfig.adjustmentPerCondition,
    numberOfConditions,
  })
  const baseYCalc = baseConfig.baseY - 9.34
  const finalY = adjustedY + parent.position.y - baseYCalc

  const position: XYPosition = {
    x: parent.position.x + nodeWidth + nodeOffsets.x,
    y: finalY,
  }
  return {
    data: {
      ...data,
      parentNode: parent.id,
      type: 'upsell',
      isFirst: false,
    },
    id: uuid(),
    position,
    ...productNodeBase,
  }
}
export function creatFirstOfferProductNode({
  parent,
  data,
  totalNodes,
}: CreateProductNodeBase & { totalNodes: number }): ProductNode {
  const midPoint = Math.floor(totalNodes / 2)
  const isEven = totalNodes % 2 === 0

  const yOffset = isEven
    ? -((nodeOffsets.y - 30) * midPoint)
    : (nodeOffsets.y - 30) * (midPoint + 1)

  const position: XYPosition = {
    x: parent.position.x,
    y: parent.position.y + yOffset,
  }

  return {
    data: {
      ...data,
      parentNode: parent.id,
      type: 'upsell',
      isFirst: false,
      isFirstOffer: true,
    },
    id: uuid(),
    position,
    ...productNodeBase,
  }
}

export function createMainFirstStartOfferProductNode(
  data: CreateProductNodeData,
  isFirstNode: boolean,
  parent: ProductNode,
): ProductNode {
  let position: XYPosition

  if (isFirstNode) {
    position = { x: 0, y: 0 }
  } else {
    position = {
      x: parent.position.x + nodeWidth + nodeOffsets.x,
      y: parent.position.y,
    }
  }
  return {
    id: uuid(),
    data: {
      ...data,
      type: 'upsell',
      isFirst: isFirstNode,
      ...(parent && { parentNode: parent.id }),
      isMainFirstOffer: true,
    },
    position,
    ...productNodeBase,
  }
}

export function createFirstProductNode(data: CreateProductNodeData): ProductNode {
  return {
    id: uuid(),
    data: { ...data, type: 'upsell', isFirst: true },
    position: { x: 0, y: 0 },
    ...productNodeBase,
  }
}

export function createProductDownsellNode({ parent, data }: CreateProductNodeBase): ProductNode {
  const position: XYPosition = {
    x: parent.position.x,
    y: parent.position.y + nodeHeight + nodeOffsets.y,
  }
  return {
    data: {
      ...data,
      parentNode: parent.id,
      type: 'downsell',
      isFirst: false,
    },
    id: uuid(),
    position,
    ...productNodeBase,
  }
}

export function createProductConditionalDownsellNode({
  parent,
  data,
  conditions,
}: CreateProductNodeBase & { conditions: Array<string> }): ProductNode {
  const adjustmentPerCondition = conditions.length * 20
  const position: XYPosition = {
    x: parent.position.x - nodeHeight + 33,
    y: parent.position.y + nodeHeight + nodeOffsets.y + adjustmentPerCondition,
  }
  return {
    data: {
      ...data,
      parentNode: parent.id,
      type: 'downsell',
      isFirst: false,
    },
    id: uuid(),
    position,
    ...productNodeBase,
  }
}

export function getRootParentFromProductNode(
  nodes: Array<ProductNode>,
  id: string,
): ProductNode | undefined {
  const initialNode = getNode(nodes, id)
  let node = initialNode
  while (node?.data?.parentNode && node.position.y !== 0) {
    node = getNode(nodes, node.data?.parentNode)
  }
  return node === initialNode ? undefined : node
}

export function getAllProductNodesRelated(
  id: string,
  nodes: BuilderNodes,
): Array<ProductNode | ConditionalNode> {
  const productNodes = nodes.filter((node) =>
    ['product', 'thankyou', 'conditional'].includes(node.type as string),
  ) as ProductNode[]

  const currentNode = nodes.find((node) => node.id === id)

  const mainNodes = productNodes.filter((node) => node.data.parentNode === id)

  const childNodes = mainNodes.flatMap((node) => getAllProductNodesRelated(node.id, nodes))

  const parentConditionalNode = nodes.find(
    (node) => node.type === 'conditional' && node.id === currentNode?.data.parentNode,
  ) as ConditionalNode

  const relatedNodes = [...mainNodes, ...childNodes]

  if (parentConditionalNode) {
    const relatedProductNodes = nodes.filter(
      (node) => node.data.parentNode === parentConditionalNode.id,
    ) as ProductNode[]

    relatedNodes.push(parentConditionalNode, ...relatedProductNodes)
  }

  const distinctRelatedNodes = relatedNodes.filter(
    (node, index, arr) => index === arr.findIndex((t) => t.id === node.id),
  )

  return distinctRelatedNodes
}

export function getNodeWithOffer(nodes: Array<ProductNode>, offerId: string) {
  return nodes.find((node) => node.data.offerId === offerId)
}
