import { deepmerge } from 'deepmerge-ts'
import type { ThankYouNode } from '@/shared/model/node-contracts'
import type { BuilderNodes } from '../../builder-store.js'

export class UpdateThankYouNode {
  execute(id: string, data: DeepPartial<ThankYouNode>, nodes: BuilderNodes) {
    const currentIndex = nodes.findIndex((n) => n.id === id)
    if (currentIndex === -1) return nodes
    const newNodes = [...nodes]
    newNodes[currentIndex] = deepmerge(nodes[currentIndex], data) as ThankYouNode
    return newNodes
  }
}
