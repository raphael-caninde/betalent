import type { EdgeProps } from 'reactflow'
import { BaseEdge, getBezierPath } from 'reactflow'

export function DashedEdge({
  id,
  sourceX,
  sourceY,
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

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      markerEnd="url(#arrow-marker-blue)"
      style={{ stroke: '#0000FF', strokeDasharray: '3' }}
    />
  )
}
