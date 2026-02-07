import { useTranslation } from 'react-i18next'
import type { Node } from 'reactflow'
import { type NodeProps, Position } from 'reactflow'
import {
  builderColors,
  conditionalNodeWidth,
  nodeHandles,
} from '@/entities/builder/lib/builder-constants'
import { getNode, getNodeCollided } from '@/entities/builder/lib/node-helpers'
import type { BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import { useConditionalNodes } from '@/entities/builder/model/use-conditional-nodes'
import { NodeBox } from '@/entities/builder/ui/node/node-box'
import { NodeHandle } from '@/entities/builder/ui/node/node-handle'
import { NodeInfoText, NodeTypeInfo } from '@/entities/builder/ui/node/node-info'

import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { getOffers, getOffersFromIds } from '@/entities/product/lib/product-helpers'
import type { Product } from '@/entities/product/model/product-contracts'
import { useListProductsQuery } from '@/entities/product/model/use-list-products-query'
import { cn } from '@/shared/lib/classnames'
import type { ConditionalEdge } from '@/shared/model/edge-contracts'
import type {
  ConditionalNode,
  ConditionalNodeData,
  PossibleNode,
} from '@/shared/model/node-contracts'
import { StartBadge } from '../start-badge.jsx'

interface ProductNodeContentProps {
  node: ConditionalNode
  parentNode?: PossibleNode
  targetingEdges: Array<ConditionalEdge>
  collidedNode?: ConditionalNode
}

function ConditionalNodeContent({ node, targetingEdges, collidedNode }: ProductNodeContentProps) {
  const { t } = useTranslation()

  const {
    snapshot: { nodes: _nodes, edges: _edges },
  } = useBuilder()

  const { data: funnel } = useFunnelQuery()
  const { data: products } = useListProductsQuery({
    projectId: funnel!.projectId,
  })

  const currentOffers = getOffersFromIds(
    getOffers((products as Product[]) || []),
    node.data?.conditions || [],
  )

  const yesEdges = targetingEdges.filter((edge) => edge.data?.type === 'truthy')
  const noEdges = targetingEdges.filter((edge) => edge.data?.type === 'falsy')

  const isTargetingYes = yesEdges.length > 0
  const isTargetingNo = noEdges.length > 0

  return (
    <NodeBox collidedNode={!!collidedNode} style={{ width: conditionalNodeWidth }} className="">
      {node.data.isFirst && (
        <StartBadge className="-left-[150px] -translate-y-1/2 absolute top-1/2 block" />
      )}
      <div className="relative flex items-center justify-between p-4">
        <NodeTypeInfo isLoading={false} nodeType="conditional" />
      </div>
      <div className={cn('relative flex flex-col items-center px-2 py-4')}>
        <div className="pt-1 pb-4">
          {currentOffers.map((offer, index) => (
            <>
              <NodeInfoText key={offer.id} className="p-4 text-neutral-dark">
                {t('chooseConditional.bought')} {offer.name}
              </NodeInfoText>
              {index < currentOffers.length - 1 && (
                <NodeInfoText className="text-center text-gray-400">
                  {t('chooseConditional.or')}
                </NodeInfoText>
              )}
            </>
          ))}
        </div>

        <div className="relative flex w-full items-center justify-between rounded-lg bg-white p-3 pb-0 font-semibold uppercase">
          <div className="relative flex w-full items-center justify-between rounded-lg border border-[#00000029] p-3">
            <p className="font-inter font-medium text-[#EE0051] text-lg leading-[140%]">
              {t('chooseConditional.no')}
            </p>
            <p className="font-inter font-medium text-[#78BB00] text-lg leading-[140%]">
              {t('chooseConditional.yes')}
            </p>
          </div>

          <NodeHandle
            hidden={!isTargetingYes}
            position={Position.Right}
            type="source"
            id={nodeHandles.right}
            style={{
              background: isTargetingYes ? '#78BB00' : builderColors.disconnected,
              marginBottom: '4%',
              marginRight: '4%',
              top: '60%',
            }}
            isConnectable={false}
          />
        </div>

        <NodeHandle hidden position={Position.Left} type="target" id={nodeHandles.left} />
        <NodeHandle hidden position={Position.Top} type="target" id={nodeHandles.top} />

        <NodeHandle
          hidden={!isTargetingNo}
          position={Position.Bottom}
          type="source"
          id={nodeHandles.bottom}
          style={{
            background: isTargetingNo ? '#C5004C' : builderColors.disconnected,
            marginLeft: '-35%',
            marginBottom: '4%',
          }}
          isConnectable={false}
        />
      </div>
    </NodeBox>
  )
}

export function CanvasEditConditionalNode({ id }: NodeProps<ConditionalNodeData>) {
  const {
    snapshot: { nodes },
  } = useBuilder()

  const { getConditionalNode, getConditionalEdgesBySource } = useConditionalNodes()
  const targetingEdges = getConditionalEdgesBySource(id) as ConditionalEdge[]
  const currentNode = getConditionalNode(id) as ConditionalNode

  const parentNode = getNode(nodes as BuilderNodes, currentNode?.data.parentNode || '')

  if (!currentNode) return null
  const collidedNode = getNodeCollided(currentNode, nodes as Array<Node>) as ConditionalNode
  return (
    <ConditionalNodeContent
      node={currentNode}
      collidedNode={collidedNode}
      targetingEdges={targetingEdges}
      parentNode={parentNode}
    />
  )
}
