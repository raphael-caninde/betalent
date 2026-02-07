import { useCallback, useRef } from 'react'
import type { Connection, OnConnectEnd } from 'reactflow'
import { type OnConnectStartParams, Position } from 'reactflow'
import { useAddMenuNode } from '@/entities/workflow/model/hooks/use-add-menu-node'

const isPositionHandle = (handleId: string | null | undefined) =>
  Object.values(Position).includes(handleId as Position)

export function useConnection(interactive: boolean) {
  const nodeRef = useRef(null)
  const connectParams = useRef<OnConnectStartParams | null>(null)
  const { addMenuNode } = useAddMenuNode(true)

  const onConnectStart = useCallback(
    (_: unknown, _connectParams: OnConnectStartParams) => {
      if (!interactive) return
      connectParams.current = _connectParams
    },
    [interactive],
  )

  const onConnectEnd: OnConnectEnd = useCallback(
    (event) => {
      const nodeId = connectParams.current?.nodeId
      const handleId = connectParams.current?.handleId
      if (!connectParams.current || !nodeId || !interactive) return

      const target = event.target as HTMLElement | null
      const targetIsPane = target?.classList.contains('react-flow__pane')

      if (!targetIsPane || !('clientX' in event)) return

      const sourceHandle = isPositionHandle(handleId) ? undefined : handleId

      addMenuNode(nodeId, sourceHandle, { x: event.clientX, y: event.clientY })
    },
    [interactive, addMenuNode],
  )

  const isValidConnection = useCallback((connection: Connection) => {
    const { source, target } = connection
    return source !== target
  }, [])

  return { nodeRef, onConnectStart, onConnectEnd, isValidConnection }
}
