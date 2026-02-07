import type { PossibleNode, ThankYouNode } from '@/shared/model/node-contracts'
import { parseEdge, parseNode } from './builder-adapters.js'
import type { BuilderEdges, BuilderNodes } from './builder-store.js'
import { useBuilder } from './builder-store.js'
import { AddThankYouElements } from './use-cases/thank-you/add-thank-you-elements.js'
import { DeleteThankYouElements } from './use-cases/thank-you/delete-thank-you-elements.js'
import { UpdateThankYouNode } from './use-cases/thank-you/update-thank-you-node.js'
import { useCreateFunnelStructureMutation } from './use-create-funnel-structure-mutation.js'

export function useThankYouNodes() {
  const {
    snapshot: { nodes: _nodes, edges: _edges },
  } = useBuilder()
  const nodes = _nodes as BuilderNodes
  const edges = _edges as BuilderEdges
  const thankYouNodes = nodes.filter((node) => node.type === 'thankyou') as ThankYouNode[]
  const { mutateAsync: createFunnelStructure, isPending } = useCreateFunnelStructureMutation()

  async function addThankYouElements({
    pageId,
    parent,
    funnelId,
    isUpsell,
  }: {
    funnelId: string
    pageId: string
    parent: PossibleNode
    isUpsell?: boolean
  }) {
    const { edges: newEdges, nodes: newNodes } = new AddThankYouElements().execute({
      edges,
      nodes,
      pageId,
      parent,
      isUpsell,
    })
    await createFunnelStructure({
      id: funnelId,
      payload: {
        edges: newEdges.map(parseEdge),
        nodes: newNodes.map(parseNode),
      },
    })
  }

  async function deleteThankYouElements({
    nodeId,
    funnelId,
  }: {
    nodeId: string
    funnelId: string
  }) {
    const { edges: newEdges, nodes: newNodes } = new DeleteThankYouElements().execute({
      edges,
      nodes,
      nodeId,
    })
    await createFunnelStructure({
      id: funnelId,
      payload: {
        edges: newEdges.map(parseEdge),
        nodes: newNodes.map(parseNode),
      },
    })
  }

  async function updateThankYouNode({
    funnelId,
    nodeId,
    data,
  }: {
    nodeId: string
    funnelId: string
    data: DeepPartial<ThankYouNode>
  }) {
    const updatedNodes = new UpdateThankYouNode().execute(nodeId, data, nodes)
    await createFunnelStructure({
      id: funnelId,
      payload: {
        edges: edges.map(parseEdge),
        nodes: updatedNodes.map(parseNode),
      },
    })
  }

  return {
    addThankYouElements,
    deleteThankYouElements,
    isSaving: isPending,
    thankYouNodes,
    updateThankYouNode,
  }
}
