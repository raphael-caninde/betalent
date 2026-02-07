import type { Node } from 'reactflow'

export interface ProductNodeData {
  offerId: string | undefined
  pageId?: string
  parentNode?: string
  tags?: string[]
  type: 'downsell' | 'upsell'
  isFirst: boolean
  workflowId?: string
  isMainFirstOffer?: boolean
  isFirstOffer?: boolean
}
export interface TrafficNodeData {
  pageId?: string
  parentNode?: string
  tags?: string[]
  isFirst: boolean
  isMainFirstTraffic?: boolean
  isFirstTraffic?: boolean
  workflowId?: string
}
export interface ConditionalNodeData {
  conditions?: string[]
  parentNode: string
  workflowId?: string
  isFirst: boolean
}
export interface ThankYouNodeData {
  pageId: string
  parentNode: string
  workflowId?: string
}

export type ProductNode = Node<ProductNodeData, 'product'>
export type TrafficNode = Node<TrafficNodeData, 'traffic'>
export type ThankYouNode = Node<ThankYouNodeData, 'thankyou'>
export type ConditionalNode = Node<ConditionalNodeData, 'conditional'>
export type PossibleNode = ProductNode | TrafficNode | ThankYouNode | ConditionalNode
