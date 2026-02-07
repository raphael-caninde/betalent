//TODO: adicionar analytics
import { Icons } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { type NodeProps, Position } from 'reactflow'
import { useGetFunnelAnalyticsQuery } from '@/entities/analytics/model/use-get-funnel-analytics-query'
import {
  analyticsHeight,
  imageNodeHeight,
  infoHeight,
  nodeHandles,
  nodeHeight,
  nodeHeightInitial,
} from '@/entities/builder/lib/builder-constants'
import { getEdgesBySource } from '@/entities/builder/lib/edge-helpers'
import { getNode, getNodeCollided } from '@/entities/builder/lib/node-helpers'
import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { NodeAddButton } from '@/entities/builder/ui/node/node-add-button'
import { NodeAddFlowButton } from '@/entities/builder/ui/node/node-add-flow-button.js'
import { NodeAddTrafficButton } from '@/entities/builder/ui/node/node-add-traffic-button.js'
import { NodeAnalyticsContainer } from '@/entities/builder/ui/node/node-analytics-container'
import { NodeAnalyticsInfo } from '@/entities/builder/ui/node/node-analytics-info'
import { NodeBox } from '@/entities/builder/ui/node/node-box'
import { NodeHandle } from '@/entities/builder/ui/node/node-handle'
import { NodeInfoText, NodeTypeInfo } from '@/entities/builder/ui/node/node-info'
import { NodeThumbnail } from '@/entities/builder/ui/node/node-thumbnail'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { useGetPageDetailsQuery } from '@/entities/page/model/use-get-page-details-query'
import { useUserQuery } from '@/entities/user/model/use-user-query'
import { useGetWorkflowQuery } from '@/entities/workflow/model/use-get-workflow-query'
import { ChangePageConnectModal } from '@/features/builder/change-page-connect/ui/change-page-connect-modal.js'
import { ConnectWorkflowModal } from '@/features/builder/connect-workflow/ui/connect-workflow-modal'
import { DeleteTrafficElementsModal } from '@/features/builder/delete-elements/ui/delete-traffic-elements-modal'
import { SelectTrafficPageModal } from '@/features/builder/select-page/ui/select-traffic-page-modal'
import {
  formatFunnelPageUrl,
  handleCopyPageLink,
  navigateToEditPage,
  navigateToPreview,
} from '@/shared/lib/page-handler'
import { useHoverVisibility } from '@/shared/lib/use-hover-visibility.js'
import type { PossibleNode, TrafficNode, TrafficNodeData } from '@/shared/model/node-contracts'
import { AddPage, ArrowAnalyticsIcon, Copy, CopyAddPlus, Thunder } from '@/shared/ui/icons'
import { AddNodeDrawer } from '../add-node-drawer.jsx'
import { StartBadge } from '../start-badge.jsx'

interface TrafficNodeContentProps {
  currentNode: TrafficNode
  collidedNode: PossibleNode | undefined
}

function TrafficNodeContent({ currentNode, collidedNode }: TrafficNodeContentProps) {
  const { t } = useTranslation()
  const analyticsTranslations = t('analytics', { returnObjects: true })
  const { data: funnel } = useFunnelQuery()
  const {
    snapshot: { edges, analyticsMode, analyticsPeriod, nodes },
  } = useBuilder()
  const { data: workflow } = useGetWorkflowQuery(currentNode.data.workflowId)
  const { data: user } = useUserQuery()

  const { isVisible: isButtonVisible, handleMouseEnter, handleMouseLeave } = useHoverVisibility()

  const {
    data: page,
    isLoading,
    isFetching,
    isRefetching,
  } = useGetPageDetailsQuery(currentNode.data.pageId)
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
  const currentNodeAnalytics = analytics?.nodes.find((node) => node.id === currentNode.id)
  const edgesBySource = getEdgesBySource(edges as BuilderEdges, currentNode.id)
  const isLoadingPage = isLoading || isFetching || isRefetching

  const pageUrl = formatFunnelPageUrl(page, funnel)

  const options = [
    {
      id: 'replace-page',
      content: (
        <span className="flex items-center gap-2 font-inter text-neutral-dark">
          <CopyAddPlus className="h-5 w-5 stroke-current" />
          {t('nodeOptions.replacePage')}
        </span>
      ),
      onClick: () => {
        void NiceModal.show(SelectTrafficPageModal, {
          source: currentNode,
          isEdit: true,
        })
      },
    },
    {
      id: 'link-page',
      content: (
        <span className="flex items-center gap-2 font-inter text-neutral-dark">
          <Copy className="h-5 w-5 stroke-current" />
          {t('nodeOptions.copyLinkPage')}
        </span>
      ),

      onClick: () =>
        void handleCopyPageLink(pageUrl, t('common.copyLink.success'), t('common.copyLink.error')),
    },
    {
      content: (
        <span className="flex items-center gap-2 font-inter text-[#C5004C]">
          <Icons.Delete className="h-5 w-5 stroke-current" /> {t('deleteNodes.remove')}
        </span>
      ),
      id: 'remove',
      onClick: () => {
        void NiceModal.show(DeleteTrafficElementsModal, {
          funnelId: funnel!.id,
          node: currentNode,
        })
      },
    },
  ]

  if (user?.profile.flags.workflowEnabled) {
    options.unshift({
      id: 'connect-workflow',
      content: (
        <span className="flex items-center gap-2 font-inter text-neutral-dark">
          <Thunder className="h-5 w-5 stroke-current" />
          {t('nodeOptions.connectWorkflow')}
        </span>
      ),
      onClick: () =>
        void NiceModal.show(ConnectWorkflowModal, {
          nodeId: currentNode.id,
        }),
    })
  }

  const sortTrafficNodes = nodes
    .filter(
      (traffic) =>
        traffic.type === 'traffic' &&
        (traffic.data.isFirstTraffic || traffic.data.isMainFirstTraffic),
    )
    .sort((a, b) => b.position.y - a.position.y)

  return (
    <NodeBox
      collidedNode={!!collidedNode}
      style={{ height: currentNodeAnalytics ? nodeHeight : nodeHeightInitial }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {currentNode.data.isFirst && (
        <StartBadge className="-left-[150px] -translate-y-1/2 absolute top-1/2 block" />
      )}
      {currentNode.data.pageId && (
        <>
          <NodeAddFlowButton
            onClick={() =>
              void NiceModal.show(AddNodeDrawer, {
                source: currentNode,
                isEdit: false,
              })
            }
          />
          <NodeAddTrafficButton
            onClick={() =>
              void NiceModal.show(AddNodeDrawer, {
                source: currentNode,
                isEdit: false,
              })
            }
          />
        </>
      )}
      <div
        style={{ height: imageNodeHeight }}
        className="flex h-full w-full flex-col overflow-hidden rounded-t-3xl"
      >
        <NodeThumbnail
          containerClassName={workflow ? 'rounded-bl-none' : ''}
          thumbnail={
            currentNode.data.pageId
              ? page?.imageUrl || '/images/placeholder.png'
              : '/images/placeholder.png'
          }
          onClick={currentNode.data.pageId ? () => navigateToPreview(pageUrl) : undefined}
          onEditClick={
            currentNode.data.pageId
              ? () => navigateToEditPage(page?.slug, funnel?.projectSlug)
              : undefined
          }
          onChangeFlowClick={
            currentNode.data.pageId
              ? () => {
                  void NiceModal.show(SelectTrafficPageModal, {
                    source: currentNode,
                    isEdit: true,
                  })
                }
              : undefined
          }
          onAddClick={
            !currentNode.data.pageId
              ? () => {
                  void NiceModal.show(SelectTrafficPageModal, {
                    source: currentNode,
                    isEdit: true,
                  })
                }
              : undefined
          }
          onNodeConnectClick={() => {
            void NiceModal.show(ChangePageConnectModal, {
              source: currentNode,
            })
          }}
          onRemoveClick={
            !currentNode.data.pageId
              ? () => {
                  void NiceModal.show(DeleteTrafficElementsModal, {
                    funnelId: funnel!.id,
                    node: currentNode,
                  })
                }
              : undefined
          }
          loading={isLoadingPage}
          nodeType={currentNode.type}
          imgClassName="rounded-t-3xl"
          options={currentNode.data.pageId ? options : undefined}
        />
      </div>
      <div
        style={{ height: infoHeight }}
        className="flex flex-col gap-1 rounded-b-3xl border-b border-b-gray-200 bg-neutral-ultra-light pt-5 pr-6 pb-5 pl-6 shadow-nodeNew"
      >
        {isLoadingPage ? (
          <div className="h-3 w-20 animate-pulse rounded bg-gray-300" />
        ) : (
          <>
            <div className="flex h-5 w-fit items-center justify-between rounded-3xl bg-container-background pr-2 font-inter font-semibold text-[8px] text-neutral-dark uppercase">
              <NodeTypeInfo isLoading={isLoadingPage} nodeType={page?.type} />
            </div>
            <NodeInfoText className="overflow-hidden truncate text-left font-medium text-neutral-dark text-xs">
              {page?.name || 'Selecione uma página'}
            </NodeInfoText>
          </>
        )}

        <NodeHandle hidden position={Position.Left} type="target" id={nodeHandles.left} />
        <NodeHandle hidden position={Position.Right} type="source" id={nodeHandles.right} />
      </div>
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

      {sortTrafficNodes.length > 0 &&
        sortTrafficNodes[0]?.id === currentNode.id &&
        !analyticsMode && (
          <div
            className={`-translate-x-1/2 absolute top-full left-1/2 z-30 translate-y-6 transition-all duration-300 ${
              isButtonVisible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
            }`}
          >
            <button
              type="button"
              className="nodrag flex h-[31px] w-[200px] items-center justify-center gap-2 rounded-full bg-white font-semibold text-[#697077] text-xs leading-[1.5] shadow-nodeNew transition hover:bg-gray-50"
              onClick={() =>
                void NiceModal.show(AddNodeDrawer, {
                  source: currentNode,
                  isStartTraffic: true,
                })
              }
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
            >
              <AddPage width={16} height={16} />
              <span className="text-center font-semibold text-[#697077] text-[10px] leading-[1.5]">
                {t('chooseTraffic.addNewPage')}
              </span>
            </button>
          </div>
        )}

      <NodeAnalyticsContainer visible={analyticsMode}>
        <NodeAnalyticsInfo
          title={analyticsTranslations.uniqueVisitors}
          value={`${currentNodeAnalytics?.uniqueViews || 0}`}
          isLoading={isLoadingAnalytics}
        />
      </NodeAnalyticsContainer>

      {edgesBySource.length === 0 && !currentNode.data.isFirstTraffic && (
        <NodeAddButton
          onClick={() =>
            void NiceModal.show(AddNodeDrawer, {
              source: currentNode,
            })
          }
        />
      )}
    </NodeBox>
  )
}
export function CanvasEditTrafficNode({ id }: NodeProps<TrafficNodeData>) {
  const {
    snapshot: { nodes },
  } = useBuilder()

  const currentNode = getNode(nodes as BuilderNodes, id) as TrafficNode

  if (!currentNode) return null
  const collidedNode = getNodeCollided(currentNode, nodes as BuilderNodes) as PossibleNode
  return <TrafficNodeContent currentNode={currentNode} collidedNode={collidedNode} />
}
