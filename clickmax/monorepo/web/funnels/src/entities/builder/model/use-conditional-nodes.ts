import { parseEdge, parseNode } from '@/entities/builder/model/builder-adapters'
import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useCreateFunnelStructureMutation } from '@/entities/builder/model/use-create-funnel-structure-mutation'
import type { PossibleNode } from '@/shared/model/node-contracts'
import type { Offer } from '@/shared/model/offer'
import { getEdgesBySource, getEdgesByTarget } from '../lib/edge-helpers.js'
import { getNode } from '../lib/node-helpers.js'
import { AddConditionalNode } from './use-cases/conditional/add-conditional-node.js'

export function useConditionalNodes() {
  const {
    snapshot: { nodes: _nodes, edges: _edges },
  } = useBuilder()
  const nodes = _nodes as BuilderNodes
  const edges = _edges as BuilderEdges
  const conditionalNodes = nodes.filter((node) => node.type === 'conditional')
  const conditionalEdges = edges.filter((edge) => edge.type === 'conditional')
  const { mutateAsync: createFunnelStructure, isPending } = useCreateFunnelStructureMutation()

  function getConditionalNode(id: string) {
    return getNode(conditionalNodes, id)
  }

  function getConditionalEdgesBySource(id: string) {
    return getEdgesBySource(conditionalEdges, id)
  }

  function getConditionalEdgesByTarget(id: string) {
    return getEdgesByTarget(conditionalEdges, id)
  }

  async function addConditionalNode({
    funnelId,
    source,
    conditions,
    isUpsell,
  }: {
    funnelId: string
    source: PossibleNode
    conditions: Offer[]
    isUpsell: boolean
  }) {
    try {
      const { edges: newEdges, nodes: newNodes } = new AddConditionalNode().execute({
        edges,
        nodes,
        source,
        conditions,
        isUpsell,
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

  return {
    conditionalNodes,
    conditionalEdges,
    addConditionalNode,
    getConditionalNode,
    getConditionalEdgesBySource,
    getConditionalEdgesByTarget,
    isLoading: isPending,
  }
}
