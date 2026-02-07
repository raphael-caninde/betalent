import type { Edge } from 'reactflow'
import { getEdge, getEdgesBySource, getEdgesByTarget } from '@/entities/builder/lib/edge-helpers'
import { parseEdge, parseNode } from '@/entities/builder/model/builder-adapters'
import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useCreateFunnelStructureMutation } from '@/entities/builder/model/use-create-funnel-structure-mutation'
import type { ProductEdge, ProductEdgeData } from '@/shared/model/edge-contracts'
import type { ProductNode, ThankYouNode } from '@/shared/model/node-contracts'
import { createProductDownsellEdge, createProductUpsellEdge } from '../lib/product-edge-helpers.js'
import { UpdateProductEdge } from './use-cases/product/update-product-edge.js'

export function useProductEdges() {
  const { mutateAsync: createFunnelStructure } = useCreateFunnelStructureMutation()
  const {
    snapshot: { edges: _edges, nodes: _nodes },
  } = useBuilder()
  const edges = _edges as BuilderEdges
  const nodes = _nodes as BuilderNodes
  const productEdges = edges.filter((edge) => edge.type === 'product') as ProductEdge[]

  function getProductEdge(id: string) {
    return getEdge(productEdges, id)
  }

  function getProductEdgesBySource(id: string) {
    return getEdgesBySource(productEdges, id)
  }

  function getProductEdgesByTarget(id: string) {
    return getEdgesByTarget(productEdges, id)
  }

  async function updateProductEdge({
    funnelId,
    edgeId,
    data,
  }: {
    edgeId: string
    funnelId: string
    data: DeepPartial<Edge<DeepPartial<ProductEdgeData>>>
  }) {
    const updatedEdges = new UpdateProductEdge().execute(edgeId, data, edges)
    await createFunnelStructure({
      id: funnelId,
      payload: {
        edges: updatedEdges.map(parseEdge),
        nodes: nodes.map(parseNode),
      },
    })
  }

  async function connectProductEdge({
    source,
    target,
    funnelId,
    isUpsell,
  }: {
    target: ProductNode | ThankYouNode
    source: ProductNode
    funnelId: string
    isUpsell: boolean
  }) {
    try {
      const edgePayload = {
        sourceId: source.id,
        targetId: target.id,
      }
      const edge = isUpsell
        ? createProductUpsellEdge({
            ...edgePayload,
            fromDownsell: source.data.type === 'downsell',
          })
        : createProductDownsellEdge(edgePayload)
      await createFunnelStructure({
        id: funnelId,
        payload: {
          edges: [...edges, edge].map(parseEdge),
          nodes: nodes.map(parseNode),
        },
      })
      return { success: true }
    } catch (_error) {
      return { success: false }
    }
  }

  return {
    productEdges,
    getProductEdge,
    getProductEdgesBySource,
    getProductEdgesByTarget,
    updateProductEdge,
    connectProductEdge,
  }
}
