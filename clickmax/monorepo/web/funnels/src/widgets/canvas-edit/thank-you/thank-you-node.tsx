// TODO: mover funnelId para dentro da propria funcao
// TODO: criar modal generico de apagar node
// TODO: analytics da pagina de obrigado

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
import { getNode, getNodeCollided } from '@/entities/builder/lib/node-helpers'
import type { BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { NodeAddFlowButton } from '@/entities/builder/ui/node/node-add-flow-button'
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
import { ConnectWorkflowModal } from '@/features/builder/connect-workflow/ui/connect-workflow-modal'
import { DeleteThankYouElementsModal } from '@/features/builder/delete-elements/ui/delete-thank-you-elements.modal'
import { SelectThankYouPageModal } from '@/features/builder/select-page/ui/select-thank-you-page-modal'
import { cn } from '@/shared/lib/classnames'
import {
  formatFunnelPageUrl,
  handleCopyPageLink,
  navigateToEditPage,
  navigateToPreview,
} from '@/shared/lib/page-handler'
import type { PossibleNode, ThankYouNode, ThankYouNodeData } from '@/shared/model/node-contracts'
import { ArrowAnalyticsIcon, Copy, CopyAddPlus, Thunder } from '@/shared/ui/icons'
import { AddNodeDrawer } from '../add-node-drawer'

interface ThankYouNodeContentProps {
  currentNode: ThankYouNode
  collidedNode: PossibleNode | undefined
}

function ThankYouNodeContent({ currentNode, collidedNode }: ThankYouNodeContentProps) {
  const { t } = useTranslation()
  const analyticsTranslations = t('analytics', { returnObjects: true })
  const {
    snapshot: { analyticsMode, analyticsPeriod },
  } = useBuilder()
  const { data: funnel } = useFunnelQuery()
  const {
    data: page,
    isLoading,
    isFetching,
    isRefetching,
  } = useGetPageDetailsQuery(currentNode.data.pageId)
  const isLoadingPage = isLoading || isFetching || isRefetching
  const { data: workflow } = useGetWorkflowQuery(currentNode.data.workflowId)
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

  const currentNodeAnalytics = analytics?.nodes.find((node) => node.id === currentNode.id)

  const pageUrl = formatFunnelPageUrl(page, funnel)

  const options = [
    {
      id: 'replace-page',
      content: (
        <span className="flex items-center gap-2 font-inter text-neutral-dark">
          <CopyAddPlus className="h-5 w-5" />
          {t('nodeOptions.replacePage')}
        </span>
      ),
      onClick: () => {
        void NiceModal.show(SelectThankYouPageModal, {
          source: currentNode,
          isEdit: true,
        })
      },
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
      content: (
        <span className="flex items-center gap-2 font-inter text-[#C5004C]">
          <Icons.Delete className="h-5 w-5 stroke-current" /> {t('deleteNodes.remove')}
        </span>
      ),
      id: 'remove',
      onClick: () => {
        void NiceModal.show(DeleteThankYouElementsModal, {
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
          <Thunder className="h-5 w-5" />
          {t('nodeOptions.connectWorkflow')}
        </span>
      ),
      onClick: () =>
        void NiceModal.show(ConnectWorkflowModal, {
          nodeId: currentNode.id,
        }),
    })
  }

  return (
    <NodeBox
      collidedNode={!!collidedNode}
      style={{ height: currentNodeAnalytics ? nodeHeight : nodeHeightInitial }}
    >
      <div
        className="h-full w-full overflow-hidden rounded-t-3xl"
        style={{ height: imageNodeHeight }}
      >
        <NodeAddFlowButton
          onClick={() =>
            void NiceModal.show(AddNodeDrawer, {
              source: currentNode,
              isEdit: false,
            })
          }
        />
        <NodeThumbnail
          containerClassName={workflow ? 'rounded-bl-none' : ''}
          thumbnail={
            currentNode.data.pageId
              ? page?.imageUrl || '/images/placeholder.png'
              : '/images/placeholder.png'
          }
          onClick={() => navigateToPreview(pageUrl)}
          onEditClick={() => navigateToEditPage(page?.slug, funnel?.projectSlug)}
          loading={isLoadingPage}
          nodeType={currentNode.type}
          imgClassName="rounded-t-3xl"
          options={options}
        />
      </div>
      <div
        style={{ height: infoHeight }}
        className="flex flex-col gap-1 rounded-b-3xl border-b border-b-gray-200 bg-neutral-ultra-light pt-5 pr-6 pb-5 pl-6 shadow-nodeNew"
      >
        <div className="flex h-5 w-fit items-center justify-between rounded-3xl bg-container-background pr-2 font-inter font-semibold text-[8px] text-neutral-dark uppercase">
          <NodeTypeInfo isLoading={isLoadingPage} nodeType={page?.type} />
        </div>
        <NodeInfoText className="overflow-hidden truncate text-left font-medium text-neutral-dark text-xs">
          {page?.name || 'Selecione uma página'}
        </NodeInfoText>
      </div>
      <NodeHandle hidden position={Position.Top} type="target" id={nodeHandles.top} />
      <NodeHandle hidden position={Position.Left} type="target" id={nodeHandles.left} />
      <NodeHandle
        hidden
        position={Position.Left}
        type="target"
        style={{ top: 'calc(50% + 20px)' }}
        id={nodeHandles.left2}
      />
      <div
        style={{ height: currentNodeAnalytics ? analyticsHeight : 0 }}
        className="flex items-center justify-center overflow-hidden rounded-lg rounded-b-3xl bg-container-background shadow-nodeNew"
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
      <span
        className={cn(
          '-right-[120px] -translate-y-1/2 pointer-events-none absolute top-1/2 flex select-none items-center justify-center rounded-[50px] border-2 border-[#ffffff0a] bg-neutral-dark px-4 py-1 font-inter font-medium text-[#DEE0E2] text-xs leading-[150%]',
        )}
      >
        {t('common.funnelEnd')}
      </span>
      <NodeAnalyticsContainer visible={analyticsMode}>
        <NodeAnalyticsInfo
          title={analyticsTranslations.uniqueVisitors}
          value={`${currentNodeAnalytics?.uniqueViews || 0}`}
          isLoading={isLoadingAnalytics}
        />
      </NodeAnalyticsContainer>
    </NodeBox>
  )
}

export function CanvasEditThankYouNode({ id }: NodeProps<ThankYouNodeData>) {
  const {
    snapshot: { nodes },
  } = useBuilder()
  const currentNode = getNode(nodes as BuilderNodes, id) as ThankYouNode
  if (!currentNode) return null
  const collidedNode = getNodeCollided(currentNode, nodes as BuilderNodes) as PossibleNode
  return <ThankYouNodeContent currentNode={currentNode} collidedNode={collidedNode} />
}
