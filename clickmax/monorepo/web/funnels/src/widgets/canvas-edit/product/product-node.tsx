import { Icons } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import type { Node } from 'reactflow'
import { type NodeProps, Position } from 'reactflow'
import { useGetFunnelAnalyticsQuery } from '@/entities/analytics/model/use-get-funnel-analytics-query'
import {
  analyticsHeight,
  builderColors,
  imageNodeHeight,
  infoHeight,
  nodeHandles,
} from '@/entities/builder/lib/builder-constants'
import { getNode, getNodeCollided } from '@/entities/builder/lib/node-helpers'
import type { BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useConditionalNodes } from '@/entities/builder/model/use-conditional-nodes'
import { useProductEdges } from '@/entities/builder/model/use-product-edges'
import { useProductNodes } from '@/entities/builder/model/use-product-nodes'
import { NodeAddButton } from '@/entities/builder/ui/node/node-add-button'
import { NodeAddFlowButton } from '@/entities/builder/ui/node/node-add-flow-button'
import { NodeAddTrafficButton } from '@/entities/builder/ui/node/node-add-traffic-button'
import { NodeAnalyticsContainer } from '@/entities/builder/ui/node/node-analytics-container'
import { NodeAnalyticsInfo } from '@/entities/builder/ui/node/node-analytics-info'
import { NodeBox } from '@/entities/builder/ui/node/node-box'
import { NodeExternalThumbnail } from '@/entities/builder/ui/node/node-external-thumbnail.js'
import { NodeHandle } from '@/entities/builder/ui/node/node-handle'
import { NodeInfo, NodeInfoText, NodeTypeInfo } from '@/entities/builder/ui/node/node-info'
import { NodeThumbnail } from '@/entities/builder/ui/node/node-thumbnail'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { useGetPageDetailsQuery } from '@/entities/page/model/use-get-page-details-query'
import { useListProductsQuery } from '@/entities/product/model/use-list-products-query'
import { useUserQuery } from '@/entities/user/model/use-user-query'
import { useGetWorkflowQuery } from '@/entities/workflow/model/use-get-workflow-query'
import { ChangePageConnectModal } from '@/features/builder/change-page-connect/ui/change-page-connect-modal.js'
import { ConnectWorkflowModal } from '@/features/builder/connect-workflow/ui/connect-workflow-modal'
import { DeleteProductElementsModal } from '@/features/builder/delete-elements/ui/delete-product-elements-modal'
import { ReplaceProductModal } from '@/features/builder/replace-product/ui/replace-product-modal'
import { SelectTrafficPageModal } from '@/features/builder/select-page/ui/select-traffic-page-modal.js'
import { ReplacePageModal } from '@/features/page/replace/ui/replace-page-modal'
import { AddProductModal } from '@/features/product/add/ui/add-product-modal'
import { formatCurrency } from '@/shared/lib/formatters.js'
import {
  formatFunnelPageUrl,
  handleCopyPageLink,
  navigateToEditPage,
  navigateToPreview,
} from '@/shared/lib/page-handler'
import { useHoverVisibility } from '@/shared/lib/use-hover-visibility.js'
import type { ConditionalEdge, ProductEdge } from '@/shared/model/edge-contracts'
import type { PossibleNode, ProductNode, ProductNodeData } from '@/shared/model/node-contracts'
import {
  ArrowAnalyticsIcon,
  Change,
  Copy,
  CopyAddPlus,
  Plus,
  ProductNodeBoxIcon,
  Thunder,
} from '@/shared/ui/icons'
import { AddNodeDrawer } from '../add-node-drawer.jsx'
import { StartBadge } from '../start-badge.jsx'

interface ProductNodeContentProps {
  node: ProductNode
  parentNode?: PossibleNode
  targetingEdges: Array<ProductEdge>
  analyticsMode: boolean
  analyticsPeriod: string
  collidedNode?: ProductNode
  conditionalSourceEdges: Array<ConditionalEdge>
}

function ProductNodeContent({
  node,
  targetingEdges,
  analyticsMode,
  collidedNode,
  analyticsPeriod,
}: ProductNodeContentProps) {
  const { t } = useTranslation()
  const analyticsTranslations = t('analytics', { returnObjects: true })
  const {
    data: page,
    isLoading,
    isFetching,
    isRefetching,
  } = useGetPageDetailsQuery(node.data.pageId)
  const {
    snapshot: { nodes: _nodes },
  } = useBuilder()

  const nodes = _nodes as BuilderNodes

  const { data: funnel } = useFunnelQuery()

  const { data: products } = useListProductsQuery({ projectId: funnel!.projectId })

  const { data: user } = useUserQuery()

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
  const { data: workflow } = useGetWorkflowQuery(node.data.workflowId)

  const currentProduct = (products || []).find((product) =>
    product.offers.some((offer) => offer.id === node.data.offerId),
  )
  const offers = currentProduct?.offers || []
  const currentOffer = offers.find((offer) => offer.id === node.data.offerId)

  function showAddNodeDrawer({
    isUpsell,
    isStartOffer,
  }: {
    isUpsell: boolean
    isStartOffer?: boolean
  }) {
    void NiceModal.show(AddNodeDrawer, {
      isUpsell,
      isStartOffer,
      source: node,
    })
  }

  const upsellEdge = targetingEdges.find((edge) => edge.data?.type === 'upsell')

  const isTargetingUpsell = !!upsellEdge
  const isTargetingDownsell = targetingEdges.some((edge) => edge.data?.type === 'downsell')

  const isCheckoutConnected = upsellEdge?.data!.isCheckoutConnected || !currentOffer?.externalUrl
  const currentNodeAnalytics = analytics?.nodes.find((currentNode) => currentNode.id === node.id)
  const isLoadingPage = isLoading || isFetching || isRefetching

  const pageUrl = formatFunnelPageUrl(page, funnel)

  const { isVisible: isButtonVisible, handleMouseEnter, handleMouseLeave } = useHoverVisibility()

  const options = [
    {
      id: 'replace-page',
      content: (
        <span className="flex items-center gap-2 font-inter text-neutral-dark">
          <CopyAddPlus className="h-5 w-5" />
          {t('nodeOptions.replacePage')}
        </span>
      ),
      onClick: () =>
        void NiceModal.show(ReplacePageModal, {
          pageId: node.data.pageId,
          pageType: node.data.type,
        }),
    },
    {
      id: 'link-page',
      content: (
        <span className="flex items-center gap-2 font-inter text-neutral-dark">
          <Copy className="h-5 w-5 stroke-[#494B4F]" />
          {t('nodeOptions.copyLinkPage')}
        </span>
      ),
      onClick: () =>
        void handleCopyPageLink(pageUrl, t('common.copyLink.success'), t('common.copyLink.error')),
    },
    {
      id: 'replace-product',
      content: (
        <span className="flex items-center gap-2 font-inter text-neutral-dark">
          <Change className="h-5 w-5" /> {t('replaceProduct.title')}
        </span>
      ),
      onClick: () =>
        void NiceModal.show(ReplaceProductModal, {
          source: node,
          onAddProductClick: () => void NiceModal.show(AddProductModal),
        }),
    },
    {
      id: 'remove',
      content: (
        <span className="flex items-center gap-2 font-inter text-[#C5004C]">
          <Icons.Delete className="h-5 w-5 stroke-current" /> {t('deleteNodes.remove')}
        </span>
      ),
      onClick: () =>
        void NiceModal.show(DeleteProductElementsModal, {
          node,
          funnelId: funnel!.id,
        }),
    },
  ]

  const externalOptions = [
    {
      id: 'link-page',
      content: (
        <span className="flex items-center gap-2 font-inter text-neutral-dark">
          <Copy className="h-5 w-5 stroke-[#494B4F]" />
          {t('nodeOptions.copyLinkPage')}
        </span>
      ),
      onClick: () =>
        void handleCopyPageLink(
          currentOffer?.externalUrl,
          t('common.copyLink.success'),
          t('common.copyLink.error'),
        ),
    },
    {
      id: 'replace-product',
      content: (
        <span className="flex items-center gap-2 font-inter text-neutral-dark">
          <Change className="h-5 w-5" /> {t('replaceProduct.title')}
        </span>
      ),
      onClick: () =>
        void NiceModal.show(ReplaceProductModal, {
          source: node,
          onAddProductClick: () => void NiceModal.show(AddProductModal),
        }),
    },
    {
      id: 'remove',
      content: (
        <span className="flex items-center gap-2 font-inter text-[#C5004C]">
          <Icons.Delete className="h-5 w-5 stroke-current" /> {t('deleteNodes.remove')}
        </span>
      ),
      onClick: () =>
        void NiceModal.show(DeleteProductElementsModal, {
          node,
          funnelId: funnel!.id,
        }),
    },
  ]

  if (user?.profile.flags.workflowEnabled) {
    options.unshift({
      id: 'connect-workflow',
      content: (
        <span className="flex items-center gap-2 font-inter text-neutral-dark">
          <Thunder className="h-5 w-5" />
          {t('nodeOptions.connectWorkflow')}
        </span>
      ),
      onClick: () =>
        void NiceModal.show(ConnectWorkflowModal, {
          nodeId: node.id,
        }),
    })
  }
  const sortOffersNodes = nodes
    .filter(
      (offers) =>
        offers.type === 'product' && (offers.data.isFirstOffer || offers.data.isMainFirstOffer),
    )
    .sort((a, b) => b.position.y - a.position.y)

  const nodeType =
    node.data?.isMainFirstOffer || node.data?.isFirstOffer ? page?.type : node?.data?.type

  const finalOptions = currentOffer?.externalUrl ? externalOptions : options

  return (
    <NodeBox
      collidedNode={!!collidedNode}
      className="flex flex-col"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {node.data.isFirst && (
        <StartBadge className="-left-[150px] -translate-y-1/2 absolute top-1/2 block" />
      )}

      {page?.id && (
        <>
          <NodeAddFlowButton
            onClick={() =>
              void NiceModal.show(AddNodeDrawer, {
                source: node,
                isEdit: false,
              })
            }
          />
          <NodeAddTrafficButton
            onClick={() =>
              void NiceModal.show(AddNodeDrawer, {
                source: node,
                isEdit: false,
              })
            }
          />
        </>
      )}
      <div
        style={{ height: imageNodeHeight }}
        className="h-full w-full overflow-hidden rounded-t-3xl"
      >
        {currentOffer?.thumbnail ? (
          <NodeExternalThumbnail
            containerClassName={workflow ? 'rounded-bl-none' : ''}
            url={currentOffer?.thumbnail ?? '/images/placeholder.png'}
            onClick={page?.id ? () => navigateToPreview(pageUrl) : undefined}
            onEditClick={
              page?.id ? () => navigateToEditPage(page?.slug, funnel?.projectSlug) : undefined
            }
            onChangeFlowClick={
              page?.id
                ? () => {
                    void NiceModal.show(SelectTrafficPageModal, {
                      source: node,
                      isEdit: true,
                    })
                  }
                : () => undefined
            }
            onAddClick={
              !page?.id
                ? () => {
                    void NiceModal.show(SelectTrafficPageModal, {
                      source: node,
                      isEdit: true,
                    })
                  }
                : undefined
            }
            onNodeConnectClick={() => {
              void NiceModal.show(ChangePageConnectModal, {
                source: node,
              })
            }}
            onRemoveClick={
              !page?.id
                ? () => {
                    void NiceModal.show(DeleteProductElementsModal, {
                      funnelId: funnel!.id,
                      node: node,
                    })
                  }
                : undefined
            }
            loading={isLoadingPage}
            nodeType={node.type}
            options={page?.id ? options : undefined}
          />
        ) : (
          <NodeThumbnail
            containerClassName={workflow ? 'rounded-bl-none' : ''}
            thumbnail={page?.imageUrl || currentOffer?.thumbnail || '/images/placeholder.png'}
            onClick={page?.id ? () => navigateToPreview(pageUrl) : undefined}
            onEditClick={
              page?.id ? () => navigateToEditPage(page?.slug, funnel?.projectSlug) : undefined
            }
            onChangeFlowClick={
              page?.id
                ? () => {
                    void NiceModal.show(SelectTrafficPageModal, {
                      source: node,
                      isEdit: true,
                    })
                  }
                : () => undefined
            }
            onAddClick={
              !page?.id
                ? () => {
                    void NiceModal.show(SelectTrafficPageModal, {
                      source: node,
                      isEdit: true,
                    })
                  }
                : undefined
            }
            onRemoveClick={
              !page?.id
                ? () => {
                    void NiceModal.show(DeleteProductElementsModal, {
                      funnelId: funnel!.id,
                      node: node,
                    })
                  }
                : undefined
            }
            onNodeConnectClick={() => {
              void NiceModal.show(ChangePageConnectModal, {
                source: node,
              })
            }}
            loading={isLoadingPage}
            nodeType={node.type}
            options={page?.id ? finalOptions : undefined}
          />
        )}
      </div>
      <div
        style={{ height: infoHeight }}
        className="flex flex-col gap-1 bg-neutral-ultra-light pt-3 pr-4 pb-3 pl-4 shadow-nodeNew"
      >
        <div className="flex h-5 w-fit items-center justify-between rounded-3xl bg-container-background pr-2 font-inter font-semibold text-[8px] text-neutral-dark uppercase">
          <NodeTypeInfo isLoading={isLoadingPage} nodeType={nodeType} />
        </div>
        <NodeInfoText className="overflow-hidden truncate text-left font-medium text-neutral-dark text-xs">
          {currentOffer?.name ? currentOffer.name : t('common.insertProduct')}
        </NodeInfoText>
      </div>
      <NodeInfo>
        <div className="flex flex-col gap-2 rounded-b-3xl">
          {offers.map((offer) => (
            <div
              key={offer.id}
              className={`flex items-center gap-3 rounded-3xl p-3 ${offer.isMain ? '' : 'bg-neutral-ultra-light'}`}
            >
              <img
                src={offer.thumbnail || (offer.isMain ? page?.imageUrl : '') || ''}
                alt={offer.name}
                className="h-12 w-12 rounded-lg object-cover"
              />
              <div className="flex flex-1 flex-col rounded-3xl">
                <div className="flex h-5 w-fit items-center justify-between gap-1 rounded-3xl bg-container-background px-2 font-inter font-semibold text-[8px] text-neutral-dark uppercase">
                  <ProductNodeBoxIcon />
                  <span
                    className={`rounded-full font-semibold text-[8px] uppercase ${offer.isMain ? 'bg-neutral-light text-neutral-dark' : 'bg-container-background text-neutral-dark'}`}
                  >
                    {offer.isMain ? 'OFERTA PRINCIPAL' : 'ORDER BUMP'}
                  </span>
                </div>
                <span className="overflow-hidden truncate text-left font-medium text-neutral-dark text-xs">
                  {offer.name}
                </span>
                <span className="p-0.5 font-family-inter font-regular text-secondary-dark text-xs">
                  {formatCurrency(offer.newPrice || offer.originalPrice, offer.currency)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </NodeInfo>

      <NodeHandle hidden position={Position.Top} type="target" id={nodeHandles.top} />
      <NodeHandle
        hidden={!isTargetingUpsell}
        position={Position.Right}
        type="source"
        id={nodeHandles.right}
        style={{
          background: isCheckoutConnected ? builderColors.upsell : builderColors.disconnected,
        }}
        isConnectable={false}
      />
      <NodeHandle hidden position={Position.Left} type="target" id={nodeHandles.left} />
      <NodeHandle
        hidden
        position={Position.Left}
        type="target"
        style={{ top: 'calc(50% + 20px)' }}
        id={nodeHandles.left2}
      />
      <NodeHandle
        hidden
        position={Position.Left}
        id={nodeHandles.left}
        type="target"
        isConnectable={false}
      />
      <NodeHandle
        hidden
        position={Position.Top}
        id={nodeHandles.top}
        type="target"
        isConnectable={false}
      />
      <div
        style={{ height: currentNodeAnalytics ? analyticsHeight : 0 }}
        className="flex items-center justify-center overflow-hidden rounded-lg rounded-b-3xl shadow-nodeNew"
      >
        <ArrowAnalyticsIcon />
      </div>

      {workflow && (
        <div className="px-6 py-5">
          <p className="flex items-center justify-between font-semibold text-[9px] uppercase">
            <span className="flex items-center gap-4 text-black-base">
              <Thunder />
              {workflow.name}
            </span>
            <span className="rounded-[14px] bg-[#3A9020] px-2.5 py-1 text-white">ativo</span>
          </p>
        </div>
      )}
      <NodeAnalyticsContainer visible={analyticsMode}>
        <NodeAnalyticsInfo
          title={analyticsTranslations.uniqueVisitors}
          value={`${currentNodeAnalytics?.uniqueViews || 0}`}
          isLoading={isLoadingAnalytics}
        />
        {(currentNodeAnalytics?.sales || -1) >= 0 && (
          <NodeAnalyticsInfo
            title={analyticsTranslations.salesAmount}
            value={`${currentNodeAnalytics?.sales || 0}`}
            isLoading={isLoadingAnalytics}
          />
        )}
        {(currentNodeAnalytics?.leads || -1) >= 0 && (
          <NodeAnalyticsInfo
            title={analyticsTranslations.leads}
            value={`${currentNodeAnalytics?.leads || 0}`}
            isLoading={isLoadingAnalytics}
          />
        )}
      </NodeAnalyticsContainer>

      {!isTargetingUpsell && !analyticsMode && !node.data.isFirstOffer && (
        <NodeAddButton onClick={() => showAddNodeDrawer({ isUpsell: true })} />
      )}

      {sortOffersNodes.length > 0 &&
        node.id === sortOffersNodes[0]!.id &&
        !analyticsMode &&
        !isTargetingDownsell && (
          <div
            className={`-translate-x-1/2 absolute top-full left-1/2 z-30 translate-y-6 transition-all duration-300 ${
              isButtonVisible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            <button
              type="button"
              className="nodrag flex h-[31px] w-[200px] items-center justify-center gap-2 rounded-full bg-white font-semibold text-[#697077] text-xs leading-[1.5] shadow-nodeNew transition hover:bg-gray-50"
              onClick={() => showAddNodeDrawer({ isUpsell: true, isStartOffer: true })}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <Plus />
              <span className="whitespace-nowrap text-center font-semibold text-[#697077] text-[10px] leading-[1.5]">
                {t('chooseProduct.addOffer')}
              </span>
            </button>
          </div>
        )}

      <NodeHandle
        hidden={!isTargetingDownsell}
        position={Position.Bottom}
        type="source"
        id={nodeHandles.bottom}
        style={{
          background: builderColors.downsell,
        }}
        isConnectable={false}
      />
    </NodeBox>
  )
}
export function CanvasEditProductNode({ id }: NodeProps<ProductNodeData>) {
  const {
    snapshot: { analyticsMode, nodes, analyticsPeriod },
  } = useBuilder()
  const { getProductNode } = useProductNodes()
  const { getProductEdgesBySource } = useProductEdges()
  const { getConditionalEdgesByTarget } = useConditionalNodes()
  const targetingEdges = getProductEdgesBySource(id)
  const currentNode = getProductNode(id)
  const conditionalSourceEdges = getConditionalEdgesByTarget(id) as ConditionalEdge[]

  const parentNode = getNode(nodes as BuilderNodes, currentNode?.data.parentNode || '')
  if (!currentNode) return null
  const collidedNode = getNodeCollided(currentNode, nodes as Array<Node>) as ProductNode
  return (
    <ProductNodeContent
      analyticsPeriod={analyticsPeriod}
      analyticsMode={analyticsMode}
      node={currentNode}
      conditionalSourceEdges={conditionalSourceEdges}
      collidedNode={collidedNode}
      targetingEdges={targetingEdges}
      parentNode={parentNode}
    />
  )
}
