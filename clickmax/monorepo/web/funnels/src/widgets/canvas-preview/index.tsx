import ReactFlow from 'reactflow'
import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import { CanvasPreviewDefaultEdge } from './default/default-edge.jsx'
import { CanvasPreviewDefaultNode } from './default/default-node.jsx'
import { CanvasPreviewProductNode } from './product/product-node.jsx'

const edgeTypes = {
  traffic: CanvasPreviewDefaultEdge,
  product: CanvasPreviewDefaultEdge,
  thankyou: CanvasPreviewDefaultEdge,
}

const nodeTypes = {
  traffic: CanvasPreviewDefaultNode,
  product: CanvasPreviewProductNode,
  thankyou: CanvasPreviewDefaultNode,
}

interface CanvasPreviewProps {
  nodes: BuilderNodes
  edges: BuilderEdges
}

export function CanvasPreview({ nodes, edges }: CanvasPreviewProps) {
  return <ReactFlow nodes={nodes} edges={edges} edgeTypes={edgeTypes} nodeTypes={nodeTypes} />
}
