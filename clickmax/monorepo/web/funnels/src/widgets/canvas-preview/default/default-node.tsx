import type { NodeProps } from 'reactflow'
import { Position, useEdges } from 'reactflow'
import { builderColors, nodeHandles } from '@/entities/builder/lib/builder-constants'
import { getEdgesBySource } from '@/entities/builder/lib/edge-helpers'
import { NodeBox } from '@/entities/builder/ui/node/node-box'
import { NodeHandle } from '@/entities/builder/ui/node/node-handle'
import { NodeThumbnail } from '@/entities/builder/ui/node/node-thumbnail'
import type { Page } from '@/entities/page/model/page-contracts'

interface CanvasPreviewProductNodeData {
  page: Page
}

export function CanvasPreviewDefaultNode({ id, data }: NodeProps<CanvasPreviewProductNodeData>) {
  const edges = useEdges<any>()
  const targetingEdges = getEdgesBySource(edges, id)
  return (
    <NodeBox collidedNode={false} className="relative">
      <NodeThumbnail thumbnail={data.page.imageUrl || ''} />
      <NodeHandle hidden position={Position.Top} type="target" id={nodeHandles.top} />
      <NodeHandle
        hidden={!targetingEdges.length}
        position={Position.Right}
        type="source"
        id={nodeHandles.right}
        style={{
          background: builderColors.upsell,
        }}
      />
      <NodeHandle hidden position={Position.Left} type="target" id={nodeHandles.left} />
      <NodeHandle
        hidden
        position={Position.Left}
        type="target"
        style={{ top: 'calc(50% + 20px)' }}
        id={nodeHandles.left2}
      />
    </NodeBox>
  )
}
