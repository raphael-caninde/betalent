import { deepmerge } from 'deepmerge-ts'
import type { Edge } from 'reactflow'
import type { BuilderEdges } from '@/entities/builder/model/builder-store'
import type { ProductEdge, ProductEdgeData } from '@/shared/model/edge-contracts'

export class UpdateProductEdge {
  execute(id: string, data: DeepPartial<Edge<DeepPartial<ProductEdgeData>>>, edges: BuilderEdges) {
    const currentIndex = edges.findIndex((n) => n.id === id)
    if (currentIndex === -1) return edges
    const newEdges = [...edges]
    newEdges[currentIndex] = deepmerge(edges[currentIndex], data) as ProductEdge
    return newEdges
  }
}
