import { createConditionalEdge } from '@/entities/builder/lib/conditional-edge-helper'
import {
  createConditionalDownsellNode,
  createConditionalUpsellNode,
} from '@/entities/builder/lib/conditional-node-helper'
import {
  createProductDownsellEdge,
  createProductUpsellEdge,
} from '@/entities/builder/lib/product-edge-helpers'
import {
  createProductConditionalDownsellNode,
  createProductConditionalUpsellNode,
} from '@/entities/builder/lib/product-node-helpers'

import type { BuilderEdges, BuilderNodes } from '@/entities/builder/model/builder-store'
import type { PossibleNode } from '@/shared/model/node-contracts'
import type { ConditionalOffer } from '@/shared/model/offer'

export class AddConditionalNode {
  execute({ edges, nodes, source, conditions, isUpsell }: AddProductUpsellNodeInput) {
    const isTraffic = source.type === 'traffic'
    const buyConditions = conditions
      .filter((condition) => condition.offerCondition == null)
      .map((condition) => condition.id)

    const conditionalNode =
      isUpsell || isTraffic
        ? createConditionalUpsellNode({
            data: {
              conditions: buyConditions,
            },
            parent: source,
          })
        : createConditionalDownsellNode({
            data: { conditions: buyConditions },
            parent: source,
          })

    const conditionalEdge =
      isUpsell || isTraffic
        ? createProductUpsellEdge({
            sourceId: source.id,
            targetId: conditionalNode.id,
          })
        : createProductDownsellEdge({
            sourceId: source.id,
            targetId: conditionalNode.id,
          })

    const filteredConditions = conditions.filter(
      (conditionOffer) => conditionOffer.offerCondition !== null,
    )

    const conditionalProductNodes = filteredConditions.map((conditionOffer) =>
      conditionOffer.offerCondition
        ? createProductConditionalUpsellNode({
            parent: conditionalNode,
            data: { offerId: conditionOffer.id },
            conditions: buyConditions,
            isUpsell,
          })
        : createProductConditionalDownsellNode({
            parent: conditionalNode,
            data: { offerId: conditionOffer.id },
            conditions: buyConditions,
          }),
    )

    const conditionalEdges = conditionalProductNodes.map((productNode, index) =>
      createConditionalEdge({
        sourceId: conditionalNode.id,
        targetId: productNode.id,
        fromTruthy: !!filteredConditions[index]?.offerCondition,
      }),
    )

    const firstOfferEdges =
      source.type === 'product' && source.data.isMainFirstOffer
        ? nodes
            .filter((n) => n.type === 'product' && n.data.isFirstOffer)
            .map((n) =>
              createProductUpsellEdge({
                sourceId: n.id,
                targetId: conditionalNode.id,
              }),
            )
        : []

    const newNodes = [...nodes, conditionalNode, ...conditionalProductNodes]

    const newEdges = [...edges, conditionalEdge, ...conditionalEdges, ...firstOfferEdges]

    return {
      nodes: newNodes,
      edges: newEdges,
    }
  }
}

export interface AddProductUpsellNodeInput {
  source: PossibleNode
  nodes: BuilderNodes
  edges: BuilderEdges
  conditions: ConditionalOffer[]
  isUpsell: boolean
}

export interface AddProductUpsellNodeOutput {
  nodes: BuilderNodes
  edges: BuilderEdges
}
