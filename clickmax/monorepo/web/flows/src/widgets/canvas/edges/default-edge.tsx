import type { EdgeProps } from 'reactflow'
import { BaseEdge, getBezierPath } from 'reactflow'

export default function DefaultEdge({
  id,
  sourceX,
  sourceY,
  // opa
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  })

  return <BaseEdge id={id} path={edgePath} markerEnd="url(#arrow-marker-gray)" />
}
