import type { XYPosition } from 'reactflow'
import { uuid } from '@/shared/lib/uuid'

import type { ConditionalNode } from '@/shared/model/node-contracts'
import type { CreateConditionalNodeBase } from '../model/builder-contracts.js'
import { conditionalNodeBase, nodeOffsets, nodeWidth } from './builder-constants.js'
import { calculateAdjustedY } from './builder-helper.js'

export function createConditionalUpsellNode({
  parent,
  data,
}: CreateConditionalNodeBase): ConditionalNode {
  const adjustedY = calculateAdjustedY({
    baseY: 10.66,
    adjustmentPerCondition: -20.11,
    numberOfConditions: data.conditions?.length || 0,
  })

  const position: XYPosition = {
    x: parent.position.x + nodeWidth + nodeOffsets.x,
    y: parent.position.y + adjustedY,
  }

  return {
    data: {
      ...data,
      parentNode: parent.id,
      isFirst: false,
    },
    id: uuid(),
    position,
    style: { width: 322, height: 382 },
    ...conditionalNodeBase,
  }
}

export function createConditionalDownsellNode({
  parent,
  data,
}: CreateConditionalNodeBase): ConditionalNode {
  const position: XYPosition = {
    x: parent.position.x - 9.2,
    y: parent.position.y + nodeWidth,
  }
  return {
    data: {
      ...data,
      parentNode: parent.id,
      isFirst: false,
    },
    id: uuid(),
    position,
    style: { width: 322, height: 382 },
    ...conditionalNodeBase,
  }
}
