import { parseEdge, parseNode } from '@/entities/builder/model/builder-adapters'
import { updateNode } from '../lib/node-helpers.js'
import type { BuilderEdges, BuilderNodes } from './builder-store.js'
import { useBuilder } from './builder-store.js'
import { useCreateFunnelStructureMutation } from './use-create-funnel-structure-mutation.js'

export function useNodes() {
  const { mutateAsync: createFunnelStructure, isPending } = useCreateFunnelStructureMutation()
  const {
    snapshot: { nodes: _nodes, edges: _edges },
  } = useBuilder()
  const nodes = _nodes as BuilderNodes
  const edges = _edges as BuilderEdges
  async function updateNodeWorkflowId({
    funnelId,
    nodeId,
    workflowId,
  }: {
    nodeId: string
    funnelId: string
    workflowId: string
  }) {
    const updatedNodes = updateNode(nodeId, { data: { workflowId } }, nodes)

    await createFunnelStructure({
      id: funnelId,
      payload: {
        edges: edges.map(parseEdge),
        nodes: updatedNodes.map(parseNode),
      },
    })
  }

  return {
    updateNodeWorkflowId,
    isPending,
  }
}
