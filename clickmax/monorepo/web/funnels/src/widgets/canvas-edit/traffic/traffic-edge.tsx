//TODO: adicionar analytics
import type { CSSProperties } from 'react'
import { BaseEdge, EdgeLabelRenderer, type EdgeProps, getSmoothStepPath } from 'reactflow'
import { useGetFunnelAnalyticsQuery } from '@/entities/analytics/model/use-get-funnel-analytics-query'
import { builderColors, productMarkers } from '@/entities/builder/lib/builder-constants'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import type { TrafficEdgeData } from '@/shared/model/edge-contracts'
import { EdgeAnalytics } from '@/shared/ui/edge/edge-analytics'

export function CanvasEditTrafficEdge({
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
  source,
  target,
}: EdgeProps<TrafficEdgeData>) {
  const {
    snapshot: { analyticsMode, analyticsPeriod },
  } = useBuilder()
  const { data: funnel } = useFunnelQuery()
  const { data: analytics, isLoading: isLoadingAnalytics } = useGetFunnelAnalyticsQuery(
    {
      domain: funnel!.domainName,
      funnelId: funnel!.id,
      path: funnel!.path,
      period: analyticsPeriod,
      projectId: funnel!.projectId,
    },
    analyticsMode,
  )
  const [edgePath] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 20,
  })
  const type = 'upsell'
  const color = builderColors[type]
  const markerId = productMarkers[type]
  const style: CSSProperties = {
    strokeWidth: 2,
    stroke: color,
  }
  const currentEdgeAnalytics = analytics?.edges.find(
    (edge) => edge.source === source && edge.target === target,
  )

  return (
    <>
      <BaseEdge
        path={edgePath}
        markerStart={`url(#${markerId}-start)`}
        markerEnd={`url(#${markerId})`}
        style={style}
      />
      <EdgeLabelRenderer>
        {analyticsMode && (
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${sourceX + 100}px,${sourceY}px)`,
            }}
          >
            <EdgeAnalytics
              percentage={currentEdgeAnalytics?.trafficPercent || 0}
              value={`${currentEdgeAnalytics?.traffic || 0} `}
              isLoading={isLoadingAnalytics}
            />
          </div>
        )}
      </EdgeLabelRenderer>
    </>
  )
}
