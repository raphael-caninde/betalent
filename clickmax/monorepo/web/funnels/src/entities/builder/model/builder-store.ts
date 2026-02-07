import {
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
  type Edge,
  type Node,
  type OnConnect,
  type OnEdgesChange,
  type OnNodesChange,
} from 'reactflow'
import { proxy, useSnapshot } from 'valtio'

import type { PossibleEdge } from '../../../shared/model/edge-contracts.js'
import type { PossibleNode } from '../../../shared/model/node-contracts.js'

export type BuilderNodes = PossibleNode[]
export type BuilderEdges = PossibleEdge[]

interface Store {
  nodes: BuilderNodes
  edges: BuilderEdges
  analyticsMode: boolean
  analyticsPeriod: string
  showMiniMap: boolean
}

const store = proxy<Store>({
  nodes: [],
  edges: [],
  analyticsMode: false,
  showMiniMap: true,
  analyticsPeriod: '30d',
})

interface Actions {
  onNodesChange: OnNodesChange
  onEdgesChange: OnEdgesChange
  onConnect: OnConnect
  setNodes: (nodes: Node[]) => void
  setEdges: (edges: Edge[]) => void
  updateEdge: (edge: Edge) => PossibleEdge[]
  toggleMinimap: () => void
  toggleAnalyticsMode: () => void
  setAnalyticsPeriod: (period: string) => void
}

const actions: Actions = {
  onNodesChange: (changes) => {
    store.nodes = applyNodeChanges<unknown>(changes, store.nodes) as BuilderNodes
  },
  onEdgesChange: (changes) => {
    //@ts-expect-error TODO: fix types
    store.edges = applyEdgeChanges(changes, store.edges)
  },
  onConnect: (connection) => {
    store.edges = addEdge(connection, store.edges) as BuilderEdges
  },
  setNodes: (nodes) => {
    store.nodes = nodes as BuilderNodes
  },
  setEdges: (edges) => {
    store.edges = edges as BuilderEdges
  },
  updateEdge: (edge) => {
    store.edges = store.edges.map((e) => (e.id === edge.id ? edge : e)) as BuilderEdges
    return store.edges
  },
  toggleMinimap: () => {
    store.showMiniMap = !store.showMiniMap
  },
  toggleAnalyticsMode: () => {
    store.analyticsMode = !store.analyticsMode
  },
  setAnalyticsPeriod: (period) => {
    store.analyticsPeriod = period
  },
}

export function useBuilder() {
  const snapshot = useSnapshot(store)
  return { snapshot, actions }
}

export { actions as builderActions }
