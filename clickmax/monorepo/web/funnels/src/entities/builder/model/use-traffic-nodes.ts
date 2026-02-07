import type { PossibleNode, ThankYouNode, TrafficNode } from '@/shared/model/node-contracts'
import { parseEdge, parseNode } from './builder-adapters.js'
import type { BuilderEdges, BuilderNodes } from './builder-store.js'
import { useBuilder } from './builder-store.js'
import { AddFirstTrafficNode } from './use-cases/traffic/add-first-traffic-node.js'
import { AddFirstStartTrafficNode } from './use-cases/traffic/add-start-traffic-node.js'
import { AddTrafficElements } from './use-cases/traffic/add-traffic-elements.js'
import { DeleteTraficElements } from './use-cases/traffic/delete-traffic-elements.js'
import { UpdateTrafficNode } from './use-cases/traffic/update-traffic-node.js'
import { useCreateFunnelStructureMutation } from './use-create-funnel-structure-mutation.js'

export function useTrafficNodes() {
  const {
    snapshot: { nodes: _nodes, edges: _edges },
  } = useBuilder()
  const nodes = _nodes as BuilderNodes
  const edges = _edges as BuilderEdges
  const trafficNodes = nodes.filter((node) => node.type === 'traffic') as ThankYouNode[]
  const totalNodes = nodes.filter(
    (node) => node.type === 'traffic' && (node.data.isFirstTraffic || node.data.isMainFirstTraffic),
  ).length

  const { mutateAsync: createFunnelStructure, isPending } = useCreateFunnelStructureMutation()

  async function addFirstTrafficNode({ funnelId, pageId }: { funnelId: string; pageId: string }) {
    try {
      const { edges: newEdges, nodes: newNodes } = new AddFirstTrafficNode().execute(pageId)
      await createFunnelStructure({
        id: funnelId,
        payload: { edges: newEdges, nodes: newNodes.map(parseNode) },
      })
      return { success: true }
    } catch (_error) {
      return { success: false }
    }
  }

  async function addFirstStartTrafficNode({
    funnelId,
    pageId,
    parent,
  }: {
    funnelId: string
    pageId: string
    parent: PossibleNode
  }) {
    try {
      const { edges: newEdges, nodes: newNodes } = new AddFirstStartTrafficNode().execute({
        nodes,
        edges,
        pageId,
        parent,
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

  async function addTrafficElements({
    pageId,
    parent,
    funnelId,
  }: {
    funnelId: string
    pageId: string
    parent: PossibleNode
  }) {
    const { edges: newEdges, nodes: newNodes } = new AddTrafficElements().execute({
      edges,
      nodes,
      pageId,
      parent,
    })
    await createFunnelStructure({
      id: funnelId,
      payload: {
        edges: newEdges.map(parseEdge),
        nodes: newNodes.map(parseNode),
      },
    })
  }

  async function deleteTrafficElements({ nodeId, funnelId }: { nodeId: string; funnelId: string }) {
    const { edges: newEdges, nodes: newNodes } = new DeleteTraficElements().execute({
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

  async function updateTrafficNode({
    funnelId,
    nodeId,
    data,
  }: {
    nodeId: string
    funnelId: string
    data: DeepPartial<TrafficNode>
  }) {
    const updatedNodes = new UpdateTrafficNode().execute(nodeId, data, nodes)
    await createFunnelStructure({
      id: funnelId,
      payload: {
        edges: edges.map(parseEdge),
        nodes: updatedNodes.map(parseNode),
      },
    })
  }

  return {
    addTrafficElements,
    deleteTrafficElements,
    isSaving: isPending,
    trafficNodes,
    updateTrafficNode,
    addFirstTrafficNode,
    addFirstStartTrafficNode,
  }
}
