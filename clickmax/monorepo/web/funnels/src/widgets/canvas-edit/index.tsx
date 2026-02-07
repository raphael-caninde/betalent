import 'reactflow/dist/style.css'

import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Edge, Node } from 'reactflow'
import ReactFlow, { MiniMap } from 'reactflow'
import { useDebouncedCallback } from 'use-debounce'
import { maxZoom, minZoom } from '@/entities/builder/lib/builder-constants'
import { parseEdge, parseNode } from '@/entities/builder/model/builder-adapters'
import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import { useBuilder } from '@/entities/builder/model/builder-store'
import {
  ConditionalEdgeMarker,
  ProductEdgeMarker,
  ProductEdgeMarkerStart,
} from '@/entities/builder/ui/product-edge-marker'
import { useFunnelQuery } from '@/entities/funnel/model/use-funnel-query'
import { funnelBuilderRepository } from '@/shared/api/funnel-builder-repository'
import { Plus } from '@/shared/ui/icons'
import { appToast } from '@/shared/ui/toast'
import { AddNodeDrawer } from './add-node-drawer.jsx'
import { CanvasControls } from './canvas-controls.jsx'
import { CanvasEditConditionalEdge } from './conditional/conditional-edge.jsx'
import { CanvasEditConditionalNode } from './conditional/conditional-node.jsx'
import { CanvasEditProductEdge } from './product/product-edge.jsx'
import { CanvasEditProductNode } from './product/product-node.jsx'
import { StartBadge } from './start-badge.jsx'
import { CanvasEditThankYouNode } from './thank-you/thank-you-node.jsx'
import { CanvasEditTrafficEdge } from './traffic/traffic-edge.jsx'
import { CanvasEditTrafficNode } from './traffic/traffic-node.jsx'

const nodeTypes = {
  product: CanvasEditProductNode,
  thankyou: CanvasEditThankYouNode,
  traffic: CanvasEditTrafficNode,
  conditional: CanvasEditConditionalNode,
}

const edgeTypes = {
  product: CanvasEditProductEdge,
  traffic: CanvasEditTrafficEdge,
  conditional: CanvasEditConditionalEdge,
}

export function CanvasEdit() {
  const { t } = useTranslation()
  const { data: funnel } = useFunnelQuery()
  const {
    snapshot: { nodes: _nodes, edges: _edges, showMiniMap },
    actions: { onConnect, onEdgesChange, onNodesChange },
  } = useBuilder()
  const nodes = _nodes as BuilderNodes
  const edges = _edges as BuilderEdges
  const [renderCount, setRenderCount] = useState(0)

  const updateFunnelStructure = useDebouncedCallback(
    () =>
      funnelBuilderRepository
        .createFunnelStructure(funnel!.id, {
          nodes: nodes.map(parseNode),
          edges: edges.map(parseEdge),
        })
        .catch(() =>
          appToast.error({
            title: 'Oops',
            description: t('common.errors.INTERNAL_ERROR'),
          }),
        ),
    1000,
  )
  return (
    <>
      <svg className="absolute top-0 left-0">
        <defs>
          <ProductEdgeMarkerStart type="disconnected" />
          <ProductEdgeMarkerStart type="downsell" />
          <ProductEdgeMarkerStart type="upsell" />
          <ConditionalEdgeMarker type="disconnected" />
          <ConditionalEdgeMarker type="downsell" />
          <ConditionalEdgeMarker type="upsell" />
          <ProductEdgeMarker type="disconnected" />
          <ProductEdgeMarker type="downsell" />
          <ProductEdgeMarker type="upsell" />
        </defs>
      </svg>
      {!nodes.length && (
        <div className="center-vertically absolute z-50 flex items-center gap-4">
          <StartBadge />
          <button
            type="button"
            className="button-green h-[40px] w-[40px] flex-center cursor-pointer rounded-full"
            onClick={() => void NiceModal.show(AddNodeDrawer)}
          >
            <Plus className="text-[#1e2022]" />
          </button>
        </div>
      )}
      <ReactFlow
        // eu preciso dessa key para forçar o ReactFlow a recriar o canvas e atualizar o viewport
        key={`react-flow-${renderCount}`}
        nodes={nodes as Node[]}
        edges={edges as Edge[]}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        defaultViewport={{ x: 1, y: 1, zoom: minZoom }}
        onNodesChange={(changes) => {
          if (changes.find((change) => change.type === 'remove')) return
          onNodesChange(changes)
          if (changes.find((change) => change.type === 'position')) {
            void updateFunnelStructure()
          }
        }}
        onEdgesChange={(changes) => {
          if (changes.find((change) => change.type === 'remove')) return
          onEdgesChange(changes)
        }}
        onConnect={onConnect}
        maxZoom={maxZoom}
        fitView
      >
        <CanvasControls onViewportChange={() => setRenderCount((current) => current + 1)} />
        {showMiniMap && (
          <MiniMap
            zoomable
            pannable
            position="bottom-right"
            className="!fixed rounded-3xl border border-[rgba(255,_255,_255,_.48)] bg-[#fbfbfb]"
          />
        )}
      </ReactFlow>
    </>
  )
}
