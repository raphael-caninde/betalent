import type { XYPosition } from 'reactflow'
import { uuid } from '@/shared/lib/uuid'
import type { PossibleNode, TrafficNode, TrafficNodeData } from '@/shared/model/node-contracts'
import type { BuilderNodes } from '../model/builder-store.js'
import { nodeOffsets } from './builder-constants.js'
import { calculatePosition } from './node-helpers.js'

export function getAllStartTrafficNodesRelated(id: string, nodes: BuilderNodes): TrafficNode[] {
  const trafficNodes = nodes.filter(
    (node) => node.type === 'traffic' && (node.data.isFirstTraffic || node.data.isMainFirstTraffic),
  ) as TrafficNode[]

  const mainNodes = trafficNodes.filter((node) => node.data.parentNode === id)

  const childNodes = mainNodes.flatMap((node) => getAllStartTrafficNodesRelated(node.id, nodes))

  return [...mainNodes, ...childNodes]
}

export function createTrafficNode({
  parent,
  pageId,
}: {
  parent: PossibleNode
  pageId: string
}): TrafficNode {
  return {
    id: uuid(),
    type: 'traffic',
    position: calculatePosition(parent.position, 'right'),
    data: {
      isFirst: false,
      pageId,
      parentNode: parent.id,
    },
  }
}

export function createFirstTrafficNode(
  data: Omit<TrafficNodeData, 'parentNode' | 'tags' | 'isFirst'>,
): TrafficNode {
  return {
    id: uuid(),
    data: { ...data, isFirst: true, isMainFirstTraffic: true },
    position: { x: 0, y: 0 },
    type: 'traffic',
  }
}

export function createStartTrafficNode(
  data: Omit<TrafficNodeData, 'parentNode' | 'tags' | 'isFirst'>,
  totalNodes: number,
  parent: PossibleNode,
): TrafficNode {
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
    id: uuid(),
    data: {
      ...data,
      isFirst: false,
      isFirstTraffic: true,
      parentNode: parent.id,
    },
    position,
    type: 'traffic',
  }
}
