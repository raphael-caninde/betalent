import type { EdgeProps } from 'reactflow'
import { BaseEdge, getSmoothStepPath } from 'reactflow'
import { builderColors, productMarkers } from '@/entities/builder/lib/builder-constants'

export function CanvasPreviewDefaultEdge({
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
}: EdgeProps) {
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 20,
  })
  return (
    <BaseEdge
      path={edgePath}
      markerEnd={`url(#${productMarkers.upsell})`}
      style={{
        strokeWidth: 2,
        stroke: builderColors.upsell,
      }}
    />
  )
}
