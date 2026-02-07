import { Position } from '@/constants'
import { globalStore } from '@/store'
import { formatterNumber } from '@/utils/formatterNumber'
import { EdgeLabelRenderer, BaseEdge, getSmoothStepPath } from 'reactflow'
import { useSnapshot } from 'valtio'

export default function Edge ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  markerEnd,
  style = {},
}) {
  const isHorizontal = !(sourcePosition === Position.Bottom || targetPosition === Position.Bottom)
  const isUpsell = targetPosition === Position.Bottom

  const { funnelEditor, analytics } = useSnapshot(globalStore)

  const [edgePath, labelX, labelY] = getSmoothStepPath({
    sourceX: isHorizontal || isUpsell ? sourceX - 10 : sourceX + 20,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 0
  })

  function getCoordAnalyticsY () {
    if (isUpsell) {
      return targetPosition === Position.Bottom ? labelY - 80 : labelY
    }

    return labelY - 80
  }

  const coordAnalyticsY = isHorizontal ? labelY : getCoordAnalyticsY()

  const foundDataEdge = funnelEditor?.edges?.find(edge => edge.id === id)

  const foundEdge = analytics.funnelEditor.data.edges?.find((edge) => {
    return edge.source === foundDataEdge.source && edge.target === foundDataEdge.target
  })

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
      <EdgeLabelRenderer>
      {funnelEditor.showAnalytics && (
          <div
            data-cy='analytics-between-nodes'
            data-flow-id={`analytics-${id}`}
            style={{
              transform: `translate(-50%, -50%) translate(${labelX}px,${coordAnalyticsY}px)`,
            }}
          className='absolute flex flex-col item-center justify-center text-center bg-[#fbfbfc] rounded-lg border-2 min-w-[84px] px-4 py-2'>
            <p className={'text-heading text-base font-semibold'}>{(foundEdge?.trafficPercent).toFixed(1)}%</p>
            <p className={'text-subtitle text-xs'}>{formatterNumber(foundEdge?.traffic)}</p>
          </div>
      )}
      </EdgeLabelRenderer>
    </>
  )
}
