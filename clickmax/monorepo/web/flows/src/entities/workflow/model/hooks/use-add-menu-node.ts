import { useCallback } from 'react'
import type { Edge, Node, XYPosition } from 'reactflow'
import { useReactFlow } from 'reactflow'
import { newNodePosition } from '@/entities/workflow/lib/position/position-helpers'
import { getStepById } from '@/entities/workflow/lib/workflow-helpers'
import { useBuilder } from '@/entities/workflow/model/builder-store'
import { useLocalWorkflow } from '@/entities/workflow/model/local-workflow'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'

export function useAddMenuNode(screenToFlow = false) {
  const {
    snapshot: { nodes, edges },
    actions,
  } = useBuilder()
  const { screenToFlowPosition } = useReactFlow()
  const { interactive } = useFlowInteractivity()

  const addMenuNode = useCallback(
    (nodeId: string, sourceHandle: string | null | undefined, coordinates: XYPosition) => {
      if (!interactive || !nodeId) return

      const id = `${(nodes.length + 1).toString()}-menu`
      const position = screenToFlow ? screenToFlowPosition(coordinates) : coordinates

      const newNode = { id, position, data: {}, type: 'menu' }
      actions.setNodes([...(nodes as Node[]), newNode])
      actions.setEdges([
        ...(edges as Edge[]),
        {
          id,
          source: nodeId,
          sourceHandle,
          target: id,
          type: 'dashed',
        },
      ])
    },
    [interactive, nodes, screenToFlow, screenToFlowPosition, actions, edges],
  )

  const hasEdge = (source: string) => !!edges.find((e) => e.source === source)

  const getHandle = useCallback((id: string, handle: string) => `${id}_${handle}`, [])

  const hasEdgeHandle = (source: string, handle?: string) =>
    !!edges.find(
      (e) =>
        e.source === source && e.sourceHandle === (handle ? getHandle(source, handle) : undefined),
    )

  return { addMenuNode, hasEdge, hasEdgeHandle, getHandle }
}

export function useAddMenuNextStep(id: string) {
  const { addMenuNode, hasEdge, hasEdgeHandle, getHandle } = useAddMenuNode()
  const { store } = useLocalWorkflow()

  const connected = hasEdge(id)

  const addMenuNextStep = useCallback(
    (handle?: string) => {
      const step = getStepById(id, store.steps)

      const stepPosition = step?.meta?.position

      if (!stepPosition) return

      const position = newNodePosition(stepPosition, true, handle)

      addMenuNode(id, handle ? getHandle(id, handle) : undefined, position)
    },
    [addMenuNode, getHandle, id, store.steps],
  )

  const isHandleConnected = (handle?: string) => hasEdgeHandle(id, handle)

  return { addMenuNextStep, connected, isHandleConnected }
}
