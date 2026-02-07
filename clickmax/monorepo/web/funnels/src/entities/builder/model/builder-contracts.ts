import type {
  ConditionalNodeData,
  PossibleNode,
  ProductNodeData,
} from '@/shared/model/node-contracts'

export type CreateProductNodeData = Omit<ProductNodeData, 'type' | 'isEnd' | 'isFirst'>

export type CreateConditionalNodeData = Omit<ConditionalNodeData, 'parentNode' | 'isFirst'>

export interface CreateProductNodeBase {
  parent: PossibleNode
  data: CreateProductNodeData
}

export interface CreateConditionalNodeBase {
  parent: PossibleNode
  data: CreateConditionalNodeData
}
