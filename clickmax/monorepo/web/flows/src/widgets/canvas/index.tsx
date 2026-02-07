import { useEffect } from 'react'
import type { DefaultEdgeOptions, Edge, Node } from 'reactflow'
import { ReactFlow, useReactFlow } from 'reactflow'
import { useBuilder } from '@/entities/workflow/model/builder-store'
import { useConnection } from '@/entities/workflow/model/hooks/use-connection'
import { useLocalWorkflow } from '@/entities/workflow/model/local-workflow'
import { useFlowInteractivity } from '@/entities/workflow/model/meta-workflow'
import 'reactflow/dist/style.css'
import { DashedEdge } from './edges/dashed-edge'
import DefaultEdge from './edges/default-edge'
import ArrowMarker from './marker/arrow-marker'
import { ActionNode } from './nodes/action-node/action-node'
import { ConditionalNode } from './nodes/conditional-node/conditional-node'
import { DelayNode } from './nodes/delay-node'
import { EmailNode } from './nodes/email-node/email-node'
import { InvokeNode } from './nodes/invoke-node'
import { MenuNode } from './nodes/menu-node'
import { SequenceNode } from './nodes/sequence-node/sequence-node'
import { TriggerNode } from './nodes/trigger-node/trigger-node'

const nodeTypes = {
  trigger: TriggerNode,
  send_message: EmailNode,
  delay: DelayNode,
  sequence: SequenceNode,
  action: ActionNode,
  invoke: InvokeNode,
  conditional: ConditionalNode,
  menu: MenuNode,
}

const edgeTypes = {
  default: DefaultEdge,
  dashed: DashedEdge,
}

const defaultEdgeOptions: DefaultEdgeOptions = { zIndex: 1001, className: 'stroke-gray-300' }

export function Canvas() {
  const {
    snapshot: { edges, nodes, panToNode, fitNodes },
    actions: builderActions,
  } = useBuilder()
  const localWorkflow = useLocalWorkflow()
  const { interactive } = useFlowInteractivity()
  const { onConnectStart, onConnectEnd, isValidConnection } = useConnection(interactive)

  const reactflow = useReactFlow()

  useEffect(() => {
    if (!panToNode) return

    const node = nodes.find((n) => n.id === panToNode)

    if (!node) return

    reactflow.setCenter(
      node.position.x + (node.width ?? 200) / 2,
      node.position.y + (node.height ?? 250) / 2 - 40,
      { duration: 250, zoom: 1.3 },
    )
    builderActions.setPanToNode('')
  }, [panToNode, builderActions])

  useEffect(() => {
    const _nodes = fitNodes.map((id) => ({ id }))
    reactflow.fitView({ nodes: _nodes, duration: 250, maxZoom: 1 })
  }, [fitNodes])

  return (
    <>
      <ArrowMarker />
      <ReactFlow
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        nodes={nodes as Node[]}
        edges={edges as Edge[]}
        nodesConnectable={interactive}
        edgesUpdatable={interactive}
        elementsSelectable={interactive}
        onConnectStart={onConnectStart}
        onConnectEnd={onConnectEnd}
        isValidConnection={isValidConnection}
        onConnect={(connection) => {
          if (!interactive) return
          localWorkflow.onEdgeConnect(connection)
          builderActions.onConnect(connection)
        }}
        onNodesChange={(changes) => {
          builderActions.onNodesChange(changes)
          localWorkflow.onNodesChange(changes)
        }}
        onEdgesChange={builderActions.onEdgesChange}
        maxZoom={1.3}
        fitView
        defaultEdgeOptions={defaultEdgeOptions}
      />
    </>
  )
}
