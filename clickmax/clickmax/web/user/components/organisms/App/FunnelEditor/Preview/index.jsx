'use client'

import ReactFlow from 'reactflow'
import Edge from '../Edge'
import Node from '../Node'
import { Marker } from '../Marker'
import { edgeSettings } from '@/store/ducks/funnelEditor'

const nodeTypes = {
  custom: Node,
}

const edgeTypes = {
  custom: Edge,
}

export default function Preview ({ data }) {
  return (
    <>
      <Marker color="#A5C4FF" id="marker-normal-state" />

      <ReactFlow
        nodes={data.nodes}
        edges={data.edges.map(edge => ({ ...edge, ...edgeSettings }))}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        maxZoom={0.9}
        fitView
      />
    </>
  )
}
