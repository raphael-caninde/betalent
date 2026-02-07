import { deepmerge } from 'deepmerge-ts'
import type { BuilderNodes } from '@/entities/builder/model/builder-store'
import type { ProductNode } from '@/shared/model/node-contracts'

export class UpdateProductNode {
  execute(id: string, data: DeepPartial<ProductNode>, nodes: BuilderNodes) {
    const currentIndex = nodes.findIndex((n) => n.id === id)
    if (currentIndex === -1) return nodes
    const newNodes = [...nodes]
    newNodes[currentIndex] = deepmerge(nodes[currentIndex], data) as ProductNode
    return newNodes
  }
}
