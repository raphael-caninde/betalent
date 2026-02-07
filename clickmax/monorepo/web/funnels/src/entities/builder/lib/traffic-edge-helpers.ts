import { uuid } from '@/shared/lib/uuid'
import type { CreateEdgeBase, TrafficEdge } from '@/shared/model/edge-contracts'
import { nodeHandles } from './builder-constants.js'

export function createTrafficEdge({ sourceId, targetId }: CreateEdgeBase): TrafficEdge {
  return {
    id: uuid(),
    source: sourceId,
    target: targetId,
    type: 'traffic',
    data: {},
    targetHandle: nodeHandles.left,
    sourceHandle: nodeHandles.right,
  }
}
