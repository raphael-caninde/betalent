import type { Edge } from 'reactflow'

export function getEdge<T extends Array<Edge>>(edges: T, id: string) {
  return edges.find((edge) => edge.id === id) as T[number] | undefined
}

export function getEdgesBySource<T extends Array<Edge>>(edges: T, id: string) {
  return edges.filter((edge) => edge.source === id) as T
}

export function getEdgesByTarget<T extends Array<Edge>>(edges: T, id: string) {
  return edges.filter((edge) => edge.target === id) as T
}

export function getAllEdgesDirectlyRelated<T extends Array<Edge>>(source: string, edges: T): T {
  const mainSourceEdges = getEdgesBySource(edges, source)
  const childSourceEdges = mainSourceEdges
    .flatMap((edge) => getAllEdgesDirectlyRelated(edge.target, edges))
    .filter((edge) => edge.source === source || edge.target === source)
  const mainTargetEdges = getEdgesByTarget(edges, source)
  const edgesToRemove = [...mainSourceEdges, ...mainTargetEdges, ...childSourceEdges]
  const uniqueEdges = edgesToRemove.filter((edge, index) => {
    return edgesToRemove.findIndex((e) => e.id === edge.id) === index
  })
  return uniqueEdges as T
}
