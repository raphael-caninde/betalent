import { type NodeProps, Position, useEdges } from 'reactflow'
import { builderColors, nodeHandles } from '@/entities/builder/lib/builder-constants'
import { getEdgesBySource } from '@/entities/builder/lib/edge-helpers'
import { NodeBox } from '@/entities/builder/ui/node/node-box'
import { NodeHandle } from '@/entities/builder/ui/node/node-handle'
import { NodeThumbnail } from '@/entities/builder/ui/node/node-thumbnail'
import type { Page } from '@/entities/page/model/page-contracts'

interface CanvasPreviewProductNodeData {
  page: Page
  type: 'upsell' | 'downsell'
}

export function CanvasPreviewProductNode({ id, data }: NodeProps<CanvasPreviewProductNodeData>) {
  const edges = useEdges<any>()
  const targetingEdges = getEdgesBySource(edges, id)
  const upsellEdge = targetingEdges.find((edge) => edge.data?.type === 'upsell')
  const isTargetingUpsell = !!upsellEdge
  const isTargetingDownsell = targetingEdges.some((edge) => edge.data?.type === 'downsell')
  return (
    <NodeBox collidedNode={false} className="relative">
      <NodeThumbnail thumbnail={data.page.imageUrl || ''} />
      <NodeHandle hidden position={Position.Top} type="target" id={nodeHandles.top} />
      <NodeHandle
        hidden={!isTargetingUpsell}
        position={Position.Right}
        type="source"
        id={nodeHandles.right}
        style={{
          background: builderColors.upsell,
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
