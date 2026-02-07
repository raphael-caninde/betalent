import { getNode } from '@/entities/builder/lib/node-helpers'
import { parseEdge, parseNode } from '@/entities/builder/model/builder-adapters'
import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useCreateFunnelStructureMutation } from '@/entities/builder/model/use-create-funnel-structure-mutation'
import type { ProductEdge } from '@/shared/model/edge-contracts'
import type { ProductNode } from '@/shared/model/node-contracts'
import type { Offer } from '@/shared/model/offer'

import { AddFirstOfferProductNode } from './use-cases/product/add-first-offer-product-node.js'

import { AddMainFirstOfferProductNode } from './use-cases/product/add-main-first-offer.js'
import { AddProductDownsellNode } from './use-cases/product/add-product-downsell-node.js'
import { AddProductUpsellNode } from './use-cases/product/add-product-upsell-node.js'
import { DeleteProductElements } from './use-cases/product/delete-product-elements.js'
import { UpdateProductNode } from './use-cases/product/update-product-node.js'

export function useProductNodes() {
  const {
    snapshot: { nodes: _nodes, edges: _edges },
  } = useBuilder()
  const nodes = _nodes as BuilderNodes
  const edges = _edges as BuilderEdges
  const productNodes = nodes.filter((node) => node.type === 'product') as ProductNode[]
  const productEdges = edges.filter((edge) => edge.type === 'product') as ProductEdge[]
  const isFirst = nodes.length === 0
  const totalNodes = nodes.filter(
    (offer) => offer.type === 'product' && (offer.data.isFirstOffer || offer.data.isMainFirstOffer),
  ).length

  const { mutateAsync: createFunnelStructure, isPending } = useCreateFunnelStructureMutation()

  function getProductNode(id: string) {
    return getNode(productNodes, id)
  }

  async function addProductUpsellNode({
    funnelId,
    offer,
    source,
    tags,
  }: {
    funnelId: string
    offer: Offer
    source: ProductNode
    tags: string[]
  }) {
    try {
      const { edges: newEdges, nodes: newNodes } = new AddProductUpsellNode().execute({
        edges,
        nodes,
        offer,
        source,
        tags,
      })
      await createFunnelStructure({
        id: funnelId,
        payload: {
          edges: newEdges.map(parseEdge),
          nodes: newNodes.map(parseNode),
        },
      })
      return { success: true }
    } catch (_error) {
      return { success: false }
    }
  }

  async function addProductDownsellNode({
    funnelId,
    offer,
    source,
    tags,
  }: {
    funnelId: string
    offer: Offer
    source: ProductNode
    tags: string[]
  }) {
    try {
      const { edges: newEdges, nodes: newNodes } = new AddProductDownsellNode().execute({
        edges,
        nodes,
        offer,
        source,
        tags,
      })
      await createFunnelStructure({
        id: funnelId,
        payload: {
          edges: newEdges.map(parseEdge),
          nodes: newNodes.map(parseNode),
        },
      })
      return { success: true }
    } catch (_error) {
      return { success: false }
    }
  }

  async function addMainFirstOfferProductNode({
    funnelId,
    offerId,
    tags,
    source,
  }: {
    offerId: string
    funnelId: string
    tags: string[]
    source: ProductNode
  }) {
    try {
      const { edges: newEdges, nodes: newNodes } = new AddMainFirstOfferProductNode().execute(
        nodes,
        edges,
        offerId,
        tags,
        isFirst,
        source,
      )

      await createFunnelStructure({
        id: funnelId,
        payload: {
          edges: newEdges.map(parseEdge),
          nodes: newNodes.map(parseNode),
        },
      })
      return { success: true }
    } catch (_error) {
      return { success: false }
    }
  }

  async function addFirstOfferProductNode({
    funnelId,
    offer,
    source,
    tags,
  }: {
    funnelId: string
    offer: Offer
    source: ProductNode
    tags: string[]
  }) {
    try {
      const { nodes: newNodes, edges: newEdges } = new AddFirstOfferProductNode().execute({
        nodes,
        edges,
        offer,
        source,
        tags,
        totalNodes,
      })

      await createFunnelStructure({
        id: funnelId,
        payload: {
          edges: newEdges.map(parseEdge),
          nodes: newNodes.map(parseNode),
        },
      })
      return { success: true }
    } catch (_error) {
      return { success: false }
    }
  }

  async function updateProductNode({
    funnelId,
    nodeId,
    data,
  }: {
    nodeId: string
    funnelId: string
    data: DeepPartial<ProductNode>
  }) {
    const updatedNodes = new UpdateProductNode().execute(nodeId, data, nodes)

    await createFunnelStructure({
      id: funnelId,
      payload: {
        edges: edges.map(parseEdge),
        nodes: updatedNodes.map(parseNode),
      },
    })
  }

  async function deleteProductElements({ funnelId, nodeId }: { nodeId: string; funnelId: string }) {
    const { edges: newEdges, nodes: newNodes } = new DeleteProductElements().execute(
      nodeId,
      nodes,
      edges,
    )
    await createFunnelStructure({
      id: funnelId,
      payload: {
        edges: newEdges.map(parseEdge),
        nodes: newNodes.map(parseNode),
      },
    })
  }

  return {
    productNodes,
    productEdges,
    getProductNode,
    addProductUpsellNode,
    updateProductNode,
    addProductDownsellNode,
    deleteProductElements,
    addFirstOfferProductNode,
    addMainFirstOfferProductNode,
    isSaving: isPending,
  }
}
