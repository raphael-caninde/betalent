import type { EdgeProps } from 'reactflow'
import { BaseEdge, getSmoothStepPath } from 'reactflow'
import { builderColors, productMarkers } from '@/entities/builder/lib/builder-constants'
import type { ProductEdgeData } from '@/shared/model/edge-contracts'

export function CanvasPreviewProductEdge({
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
  data,
}: EdgeProps<ProductEdgeData>) {
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 20,
  })
  const marker = productMarkers[data!.type]
  const color = builderColors[data!.type]
  return (
    <BaseEdge
      path={edgePath}
      markerEnd={`url(#${marker})`}
      style={{
        strokeWidth: 2,
        stroke: color,
      }}
    />
  )
}
