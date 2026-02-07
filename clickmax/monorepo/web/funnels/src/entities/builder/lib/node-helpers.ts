import { deepmerge } from 'deepmerge-ts'
import type { Node, XYPosition } from 'reactflow'
import type { PossibleNode } from '@/shared/model/node-contracts'
import type { BuilderNodes } from '../model/builder-store.js'
import { nodeHeight, nodeOffsets, nodeWidth } from './builder-constants.js'

export function getNode<T extends Array<Node>>(nodes: T, id: string) {
  return nodes.find((node) => node.id === id) as T[number] | undefined
}

export function getNodeCollided(node: Node, nodes: Array<Node>) {
  if (!node.width || !node.height) return undefined
  const centerX = node.position.x + node.width / 2
  const centerY = node.position.y + node.height / 2
  const targetNode = nodes.find((n) => {
    if (!n.width || !n.height) return false
    return (
      centerX > n.position.x &&
      centerX < n.position.x + n.width &&
      centerY > n.position.y &&
      centerY < n.position.y + n.height &&
      n.id !== node.id
    )
  })

  return targetNode
}

export function calculatePosition(parentPosition: XYPosition, to: 'right' | 'bottom'): XYPosition {
  if (to === 'bottom')
    return {
      x: parentPosition.x,
      y: parentPosition.y + nodeHeight + nodeOffsets.y,
    }
  return {
    x: parentPosition.x + nodeWidth + nodeOffsets.x,
    y: parentPosition.y,
  }
}

export function updateNode<T extends PossibleNode>(
  id: string,
  data: DeepPartial<T>,
  nodes: BuilderNodes,
) {
  const currentIndex = nodes.findIndex((n) => n.id === id)
  if (currentIndex === -1) return nodes
  const newNodes = [...nodes]
  newNodes[currentIndex] = deepmerge(nodes[currentIndex], data) as T
  return newNodes
}
