import NiceModal from '@ebay/nice-modal-react'
import type { CSSProperties } from 'react'
import { useTranslation } from 'react-i18next'
import { BaseEdge, EdgeLabelRenderer, type EdgeProps, getSmoothStepPath } from 'reactflow'
import { useGetFunnelAnalyticsQuery } from '@/entities/analytics/model/use-get-funnel-analytics-query'
import {
  builderConditionalColors,
  conditionalMarkers,
} from '@/entities/builder/lib/builder-constants'
import { getEdgeProductStatus } from '@/entities/builder/lib/product-edge-helpers'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useProductNodes } from '@/entities/builder/model/use-product-nodes'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { getOffer, getOffers } from '@/entities/product/lib/product-helpers'
import { useListProductsQuery } from '@/entities/product/model/use-list-products-query'
import { ConnectCheckoutModal } from '@/features/builder/connect-checkout/ui/connect-checkout-modal'
import type { ProductEdgeData } from '@/shared/model/edge-contracts'
import { EdgeAnalytics } from '@/shared/ui/edge/edge-analytics'
import { Check, WarningOutline } from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'

export function CanvasEditConditionalEdge({
  id,
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
  source,
  target,
  data,
}: EdgeProps<ProductEdgeData>) {
  const { t } = useTranslation()
  const {
    snapshot: { analyticsMode, analyticsPeriod },
  } = useBuilder()
  const { getProductNode } = useProductNodes()
  const { data: funnel } = useFunnelQuery()
  const { data: products } = useListProductsQuery({
    projectId: funnel!.projectId,
  })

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

  const sourceNode = getProductNode(source)

  const sourceOffer = getOffer(getOffers(products || []), sourceNode?.data.offerId || '')

  const isCheckoutConnected = data?.isCheckoutConnected || false
  const productType = sourceOffer?.externalUrl ? 'external' : 'internal'
  const type = getEdgeProductStatus({
    type: data!.type,
    isCheckoutConnected,
    productType,
  })
  const isDownsell = type === 'downsell'
  const color = builderConditionalColors[type]
  const markerId = conditionalMarkers[type]
  const style: CSSProperties = {
    strokeWidth: 2,
    strokeDasharray: type !== 'disconnected' ? undefined : 7,
    stroke: color,
  }
  function showConnectCheckoutModal() {
    void NiceModal.show(ConnectCheckoutModal, {
      offer: sourceOffer,
      edgeId: id,
    })
  }
  const currentEdgeAnalytics = analytics?.edges.find(
    (edge) => edge.source === source && edge.target === target,
  )
  return (
    <>
      <BaseEdge path={edgePath} markerEnd={`url(#${markerId})`} style={style} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${sourceX + (isDownsell ? 0 : 100)}px,${sourceY + (isDownsell ? 100 : 0)}px)`,
            pointerEvents: 'all',
          }}
          className="nodrag nopan"
          onClick={
            analyticsMode || productType === 'internal' ? undefined : showConnectCheckoutModal
          }
          onKeyDown={
            analyticsMode || productType === 'internal' ? undefined : showConnectCheckoutModal
          }
        >
          {(() => {
            if (analyticsMode) {
              return (
                <EdgeAnalytics
                  percentage={currentEdgeAnalytics?.trafficPercent || 0}
                  value={`${currentEdgeAnalytics?.traffic || 0} `}
                  isLoading={isLoadingAnalytics}
                />
              )
            }
            if (isDownsell) return null
            if (productType === 'internal') return null
            return isCheckoutConnected ? (
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-green-800"
              >
                <Check className="stroke-[#F8F9FA]" />
              </button>
            ) : (
              <Tooltip message={t('common.addLink')}>
                <button
                  type="button"
                  className="flex h-[60px] w-[60px] items-center justify-center rounded-full border border-gray-300 bg-gray-100"
                >
                  <WarningOutline />
                </button>
              </Tooltip>
            )
          })()}
        </div>
      </EdgeLabelRenderer>
    </>
  )
}
