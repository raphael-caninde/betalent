import type { Edge } from 'reactflow'

export interface CreateEdgeBase {
  targetId: string
  sourceId: string
}
export interface ProductEdgeData {
  type: 'upsell' | 'downsell'
  isCheckoutConnected: boolean
}
export type TrafficEdgeData = {
  _brand?: undefined
}
export interface ConditionalEdgeData {
  type: 'truthy' | 'falsy'
}

export type ProductEdge = Edge<ProductEdgeData> & { type: 'product' }
export type TrafficEdge = Edge<TrafficEdgeData> & { type: 'traffic' }
export type ConditionalEdge = Edge<ConditionalEdgeData> & {
  type: 'conditional'
}
export type PossibleEdge = ProductEdge | TrafficEdge | ConditionalEdge
