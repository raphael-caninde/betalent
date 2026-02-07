import { uuid } from '@/shared/lib/uuid'
import type { PossibleNode, ThankYouNode } from '@/shared/model/node-contracts'
import { calculatePosition } from './node-helpers.js'

export function createThankYouNode({
  parent,
  pageId,
  position,
}: {
  parent: PossibleNode
  pageId: string
  position: 'right' | 'bottom'
}): ThankYouNode {
  return {
    id: uuid(),
    type: 'thankyou',
    position: calculatePosition(parent.position, position),
    data: {
      pageId,
      parentNode: parent.id,
    },
  }
}
