import type { Connection, EdgeChange, NodeChange } from 'reactflow'
import { addEdge, applyEdgeChanges, applyNodeChanges, type Edge, type Node } from 'reactflow'
import { proxy, useSnapshot } from 'valtio'
import { stepsToEdges, stepToNode, type Workflow } from '../lib/workflow-helpers'

interface Store {
  nodes: Node[]
  edges: Edge[]
  analyticsMode: boolean
  panToNode: string
  highlightNodes: string[]
  fitNodes: string[]
}

const store = proxy<Store>({
  nodes: [],
  edges: [],
  analyticsMode: false,
  panToNode: '',
  highlightNodes: [],
  fitNodes: [],
})

const actions = {
  updateFromWorkflow(workflow: Workflow) {
    store.nodes = workflow.steps.map(stepToNode).filter(Boolean) as Node[]
    store.edges = stepsToEdges(workflow.steps)
  },
  onNodesChange: (changes: NodeChange[]) => {
    store.nodes = applyNodeChanges(changes, store.nodes)
  },
  onEdgesChange: (changes: EdgeChange[]) => {
    store.edges = applyEdgeChanges(changes, store.edges)
  },
  onConnect: (connection: Connection) => {
    store.edges = addEdge(connection, store.edges)
  },
  setNodes: (nodes: Node[]) => {
    store.nodes = nodes
  },
  setEdges: (edges: Edge[]) => {
    store.edges = edges
  },
  toggleAnalyticsMode: () => {
    store.analyticsMode = !store.analyticsMode
  },
  setPanToNode: (nodeId: string) => {
    store.panToNode = nodeId
  },
  setHighlightNodes: (nodeIds: string[]) => {
    store.highlightNodes = nodeIds
  },
  setFitNodes: (nodeIds: string[]) => {
    store.fitNodes = nodeIds
  },
}

/** @internal */
export function useBuilder() {
  const snapshot = useSnapshot(store)
  return { snapshot, actions }
}
