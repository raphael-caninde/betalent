'use client'

import ReactFlow, {
  useViewport,
  useReactFlow,
  ReactFlowProvider,
  MiniMap,
  Controls,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { v4 as uuid } from 'uuid'
import Node from '../Node'
import Edge from '../Edge'
import { Modals, Position } from '@/constants'
import { Marker } from '../Marker'
import { useEffect, useRef } from 'react'
import { Icons } from '@/components/atoms'
import { useParams } from 'next/navigation'
import { edgeSettings, funnelEditorActions, funnelEditorStore } from '@/store/ducks/funnelEditor'
import { useSnapshot } from 'valtio'
import { modalActions } from '@/store/ducks/modal'
import { cloneDeep } from 'lodash'
import { useTranslations } from 'next-intl'

const nodeTypes = {
  custom: Node,
}

const edgeTypes = {
  custom: Edge,
}

const minZoom = 0.5
const maxZoom = 0.9

function FlowBase () {
  const t = useTranslations('FunnelEditor')

  const { zoom, x, y } = useViewport()

  const initializedRef = useRef(false)
  const initialRef = useRef({ zoom, x, y })

  const { zoomIn, zoomOut, setViewport } = useReactFlow()
  const { projectSlug, funnelPath } = useParams()

  const { nodes, edges, showMap, refetch } = useSnapshot(funnelEditorStore)

  function openModal () {
    modalActions.open({ id: Modals.NEW_PAGE })
  }

  function onNodeClick (event) {
    const clonedNodes = cloneDeep(nodes)
    const clonedEdges = cloneDeep(edges)

    const target = event.target

    const position = target.getAttribute('data-add-node')

    if (!position) return

    const prevNodeId = target.getAttribute('data-prev-node')
    const prevNode = clonedNodes.find(node => node.id === prevNodeId)

    const newNodeId = uuid()
    const newEdgeId = `e${prevNodeId}-${newNodeId}`

    const newPosition = position === Position.Right ? { x: prevNode.position.x + 430, y: 0 } : { x: prevNode.position.x + 215, y: prevNode.position.y + 430 }
    const newNode = {
      id: newNodeId,
      type: 'custom',
      position: newPosition,
      data: {
        sources: [
          { position: Position.Right },
          { position: Position.Bottom }
        ],
        targets: [Position.Left]
      }
    }
    const newEdge = {
      id: newEdgeId,
      source: prevNodeId,
      target: newNodeId,
      sourceHandle: position,
      data: {
        label: '94%',
      },
    }

    const upsellEdgeId = uuid()

    const upsellEdge = {
      id: upsellEdgeId,
      source: newNodeId,
      target: null,
      sourceHandle: Position.Right,
    }

    const updatedNodes = cloneDeep(nodes).map((node) => {
      if (node.id !== prevNodeId) return node

      const newSources = prevNode.data.sources.map((source) => {
        if (source.position !== position) return source

        source.edgeId = newEdgeId

        return source
      })

      node.data.sources = newSources

      return node
    })

    const newNodes = [newNode].concat(updatedNodes)
    const newEdges = [newEdge].concat(clonedEdges)

    if (position === Position.Bottom) {
      newEdges.push(upsellEdge)
    }

    funnelEditorActions.setFlow({ nodes: newNodes, edges: newEdges })
    openModal()
  }

  function addInitialNode () {
    funnelEditorActions.setFlow({
      nodes: [
        {
          id: uuid(),
          type: 'custom',
          position: { x: 0, y: 0 },
          data: { sources: [{ position: Position.Right }, { position: Position.Bottom }], firstNode: true, }
        }
      ],
      edges: []
    })
    openModal()
  }

  useEffect(() => {
    funnelEditorActions.getList({ projectSlug, funnelPath })

    return () => funnelEditorActions.reset()
  }, [projectSlug, funnelPath, refetch])

  useEffect(() => {
    if (!initializedRef.current && x > 1) {
      initialRef.current = { zoom, x, y }
      initializedRef.current = true
    }
  }, [zoom, x, y])

  return (
    <>
      <Marker color={edgeSettings.style.stroke} id="marker-normal-state" />

      {nodes && nodes.length === 0 && (
        <div className='z-10 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-6'>
          <p className='text-base font-medium text-[#7A8696]'>{t('title')}</p>

          <div className='flex items-center'>
            <button
              onClick={addInitialNode}
              className='flex items-center justify-center rounded-full border-2 border-main-500 w-9 h-9'
              data-cy="add-first-node-button"
            >
              <Icons.Plus className="stroke-main-500" />
            </button>
            <svg width="91" height="14" viewBox="0 0 91 14" fill="none">
              <path d="M0 7L88 7" stroke="#A5C4FF" strokeWidth="2"/>
              <path d="M83 1L89 7L83 13" stroke="#A5C4FF" strokeWidth="2"/>
            </svg>
          </div>
        </div>
      )}

      <ReactFlow
        key={`flow-${nodes ? nodes.length : 0}`}
        onNodeClick={onNodeClick}
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitView
        maxZoom={maxZoom}
        defaultViewport={{ x: 1, y: 1, zoom: minZoom }}
      >
        <Controls
          showFitView={false}
          showInteractive={false}
          showZoom={false}
          className='flex p-2 border-details-line rounded-[4px]'
          style={{ left: showMap ? '222px' : 0 }}
        >
          <button
            className='pointer pr-3 border-r border-r-details-line disabled:opacity-50'
            onClick={() => zoomIn()} disabled={zoom === maxZoom}
          >
            <Icons.ZoomIn className="stroke-subtitle" />
          </button>
          <button
            className='pointer px-3 border-r border-r-details-line disabled:opacity-50'
            onClick={() => zoomOut()} disabled={zoom === minZoom}
          >
            <Icons.ZoomOut className="stroke-subtitle" />
          </button>
          <button
            className='text-sm font-medium text-subtitle px-3 border-r border-r-details-line disabled:opacity-50'
            onClick={() => setViewport({ x: initialRef.current.x, y: initialRef.current.y, zoom: initialRef.current.zoom })}
            disabled={zoom === initialRef.current.zoom}
          >
            {t('reset')}
          </button>
          <button
            className='text-sm font-medium text-subtitle pl-3 disabled:opacity-50'
            onClick={() => setViewport({ x: initialRef.current.x, y: initialRef.current.y, zoom: maxZoom })}
            disabled={zoom === maxZoom}
          >
            {t('screen')}
          </button>
        </Controls>
        {showMap && <MiniMap zoomable pannable position='bottom-left' />}
      </ReactFlow>
    </>
  )
}

export default function Flow () {
  return (
    <ReactFlowProvider>
      <FlowBase />
    </ReactFlowProvider>
  )
}
