import { uuid } from '@/shared/lib/uuid'
import type { ConditionalEdge, CreateEdgeBase } from '@/shared/model/edge-contracts'
import { nodeHandles } from './builder-constants.js'

export function createConditionalEdge({
  targetId,
  sourceId,
  fromTruthy,
}: CreateEdgeBase & { fromTruthy?: boolean }): ConditionalEdge {
  return {
    id: uuid(),
    source: sourceId,
    target: targetId,
    data: { type: fromTruthy ? 'truthy' : 'falsy' },
    type: 'conditional',
    sourceHandle: fromTruthy ? nodeHandles.right : nodeHandles.bottom,
    targetHandle: fromTruthy ? nodeHandles.left : nodeHandles.top,
  }
}
