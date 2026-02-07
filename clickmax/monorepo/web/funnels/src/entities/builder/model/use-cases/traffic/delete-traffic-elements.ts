import { getEdgesBySource, getEdgesByTarget } from '@/entities/builder/lib/edge-helpers'
import { getNode } from '@/entities/builder/lib/node-helpers'
import type { BuilderEdges, BuilderNodes } from '../../builder-store.js'

interface DeleteTrafficElementsInput {
  nodes: BuilderNodes
  edges: BuilderEdges
  nodeId: string
}

export class DeleteTraficElements {
  execute({ nodes, edges, nodeId }: DeleteTrafficElementsInput): {
    nodes: BuilderNodes
    edges: BuilderEdges
  } {
    const nodeToRemove = getNode(nodes, nodeId)
    const edgeToRemove = getEdgesBySource(edges, nodeId)[0] || getEdgesByTarget(edges, nodeId)[0]
    const allEdgesToRemove = [
      ...getEdgesBySource(edges, nodeId),
      ...getEdgesByTarget(edges, nodeId),
    ]
    const isMainFirstNode = nodes.some(
      (node) =>
        node.type === 'traffic' &&
        node.data.isMainFirstTraffic &&
        allEdgesToRemove.some((edge) => edge.source === node.id || edge.target === node.id),
    )
    const isStartTrafficNode = nodes.some(
      (node) =>
        node.type === 'traffic' &&
        node.data.isFirstTraffic &&
        allEdgesToRemove.some((edge) => edge.source === node.id || edge.target === node.id),
    )
    const updatedEdges = edges.filter((edge) => {
      if (isMainFirstNode && isStartTrafficNode) {
        return !allEdgesToRemove.includes(edge)
      }
      return edge !== edgeToRemove
    })
    const nextNode = getNode(nodes, edgeToRemove?.target!)
    const previousEdge = getEdgesByTarget(edges, nodeId)[0]
    const actualMainFirstNode =
      nodeToRemove?.type === 'traffic' && nodeToRemove?.data.isMainFirstTraffic

    const associatedStartTraffic = actualMainFirstNode
      ? nodes.filter((node) => node.type === 'traffic' && node.data.isFirstTraffic)
      : []

    const updatedNodes = nodes
      .filter((node) => node.id !== nodeId && !associatedStartTraffic.includes(node))
      .map((node) => {
        if (node !== nextNode) {
          return node
        }
        if (node.type === 'traffic') {
          return {
            ...node,
            data: {
              ...node.data,
              isFirst: !nodeToRemove?.data.parentNode,
              parentNode: nodeToRemove?.data.parentNode,
              isMainFirstTraffic: actualMainFirstNode,
            },
          }
        }
        if (node.type === 'product') {
          return {
            ...node,
            data: {
              ...node.data,
              isFirst: !nodeToRemove?.data.parentNode,
              parentNode: nodeToRemove?.data.parentNode,
            },
          }
        }
        return node
      })

    if (previousEdge && nextNode) {
      const updatedPreviousEdge = {
        ...previousEdge,
        target: nextNode.id,
      }
      const previousEdgeIndex = updatedEdges.indexOf(previousEdge)
      updatedEdges[previousEdgeIndex] = updatedPreviousEdge
    }
    return {
      nodes: updatedNodes.filter((node) => {
        if (updatedNodes.length === 1 && node.type === 'thankyou') return false
        return true
      }),
      edges: updatedEdges,
    }
  }
}
