import { uuid } from '@/shared/lib/uuid'
import type {
  ConditionalEdgeData,
  CreateEdgeBase,
  ProductEdge,
  ProductEdgeData,
} from '@/shared/model/edge-contracts'
import { type builderColors, nodeHandles } from './builder-constants.js'

export function getEdgeProductStatus({
  type,
  isCheckoutConnected,
  productType,
}: {
  type: ProductEdgeData['type'] | ConditionalEdgeData['type']
  isCheckoutConnected: boolean
  productType: 'external' | 'internal'
}): keyof typeof builderColors {
  if (type === 'truthy') return 'upsell'
  if (type === 'falsy') return 'downsell'
  if (type === 'downsell') return 'downsell'
  if (productType === 'internal') return 'upsell'
  return isCheckoutConnected ? 'upsell' : 'disconnected'
}

export function createProductDownsellEdge({ targetId, sourceId }: CreateEdgeBase): ProductEdge {
  return {
    id: uuid(),
    source: sourceId,
    target: targetId,
    data: { type: 'downsell', isCheckoutConnected: false },
    type: 'product',
    targetHandle: nodeHandles.top,
    sourceHandle: nodeHandles.bottom,
  }
}

export function createProductUpsellEdge({
  targetId,
  sourceId,
  fromDownsell,
}: CreateEdgeBase & { fromDownsell?: boolean }): ProductEdge {
  return {
    id: uuid(),
    source: sourceId,
    target: targetId,
    data: { type: 'upsell', isCheckoutConnected: false },
    type: 'product',
    targetHandle: fromDownsell ? nodeHandles.left2 : nodeHandles.left,
    sourceHandle: nodeHandles.right,
  }
}

export function createProductStartOfferEdge({ targetId, sourceId }: CreateEdgeBase): ProductEdge {
  return {
    id: uuid(),
    source: sourceId,
    target: targetId,
    data: { type: 'upsell', isCheckoutConnected: false },
    type: 'product',
    targetHandle: nodeHandles.top,
    sourceHandle: nodeHandles.bottom,
  }
}
