import type {
  CreateFunnelStructureBodyEdgesItem,
  CreateFunnelStructureBodyNodesItem,
} from '@clickmax/funnels-sdk'
import type { PossibleEdge } from '../../../shared/model/edge-contracts.js'
import type { PossibleNode } from '../../../shared/model/node-contracts.js'

export function parseEdge(edge: PossibleEdge): CreateFunnelStructureBodyEdgesItem {
  // eu não estou louco em fazer isso, o typescript que está se perdendo
  if (edge.type === 'conditional') {
    return {
      id: edge.id,
      source: edge.source,
      sourceHandle: edge.sourceHandle!,
      target: edge.target,
      targetHandle: edge.targetHandle!,
      data: edge.data!,
      type: edge.type,
    }
  }
  if (edge.type === 'product') {
    return {
      id: edge.id,
      source: edge.source,
      sourceHandle: edge.sourceHandle!,
      target: edge.target,
      targetHandle: edge.targetHandle!,
      data: edge.data!,
      type: edge.type,
    }
  }
  return {
    id: edge.id,
    source: edge.source,
    sourceHandle: edge.sourceHandle!,
    target: edge.target,
    targetHandle: edge.targetHandle!,
    data: edge.data!,
    type: edge.type,
  }
}

export function parseNode(node: PossibleNode): CreateFunnelStructureBodyNodesItem {
  // eu não estou louco em fazer isso, o typescript que está se perdendo
  if (node.type === 'conditional') {
    return {
      id: node.id,
      position: node.position,
      data: node.data,
      type: node.type,
    }
  }
  if (node.type === 'thankyou') {
    return {
      id: node.id,
      position: node.position,
      data: node.data,
      type: node.type,
    }
  }
  if (node.type === 'product') {
    return {
      id: node.id,
      position: node.position,
      data: node.data,
      type: node.type,
    }
  }
  return {
    id: node.id,
    position: node.position,
    data: node.data,
    type: node.type!,
  }
}
