import EdgeUpsell from './edgeUpsell.js'
import EdgeDownsell from './edgeDownsell.js'

export default class Node {
  #rightMove = { x: 500, y: 0 }
  #downMove = { x: 250, y: 350 }
  #cardSize = 285
  #cardHalf = this.#cardSize / 2
  #cardThird = this.#cardSize / 3

  rightSource = { position: 'right' }
  bottomSource = { position: 'bottom' }
  xPosition
  yPosition
  firstNode
  node = {}
  edgeUpsell
  edgeDownsell
  nextUpsellNodeId

  constructor({
    minify,
    schema,
    rawEdges,
    rawNode,
    firstNode,
    xPosition,
    yPosition,
    nextUpsellNodeId,
  }) {
    this.minify = !!minify
    this.schema = schema
    this.rawEdges = rawEdges
    this.rawNode = rawNode
    this.firstNode = firstNode ?? false
    this.xPosition = xPosition ?? 0
    this.yPosition = yPosition ?? 0
    this.nextUpsellNodeId = nextUpsellNodeId
    this.node = Object.assign(this.node, {
      id: rawNode.id,
      type: 'custom',
    })
  }

  format() {
    this.node = Object.assign(this.node, {
      pageId: this.rawNode.pageId,
      position: {
        x: this.xPosition,
        y: this.yPosition,
      },
      data: {
        sources: [this.rightSource, this.bottomSource],
        targets: ['left', 'bottom'],
      },
    })

    if (!this.minify) {
      this.node = Object.assign(this.node, {
        data: Object.assign(this.node.data, {
          firstNode: this.firstNode,
        }),
        nextNode: this.nextUpsellNodeId,
      })
    }

    return this.node
  }

  assemble() {
    this.edgeDownsell = new EdgeDownsell({ minify: this.minify, node: this }).find().assemble()
    this.edgeUpsell = new EdgeUpsell({ minify: this.minify, node: this }).find().assemble()

    this.schema.nodes.push(this.format())

    return this
  }

  nextNode() {
    if (this.edgeDownsell.rawEdge) {
      const nextNode = this.schema.rawNodes.find(({ id }) => id === this.edgeDownsell.nextNodeId)

      if (!nextNode) {
        return this
      }

      new Node({
        minify: this.minify,
        schema: this.schema,
        rawEdges: this.schema.rawEdges,
        rawNode: nextNode,
        xPosition: this.xPosition + this.#downMove.x,
        yPosition: this.yPosition + this.#downMove.y,
        nextUpsellNodeId: this.nextUpsellNodeId,
      })
        .assemble()
        .nextNode()
    }

    if (this.edgeUpsell.rawEdge) {
      const nextNode = this.schema.rawNodes.find(({ id }) => id === this.edgeUpsell.nextNodeId)

      if (!nextNode) {
        return this
      }

      if (this.yPosition === 0) {
        const downsellEdgeCount = this.schema.edges.filter(({ target, targetHandle }) =>
          target === this.edgeUpsell.node.nextUpsellNodeId &&
          targetHandle === 'bottom',
        ).length

        const cardOverlap = (this.#cardHalf - this.#cardThird) * 2 + this.#cardHalf
        const xToSum = downsellEdgeCount > 1
          ? this.#cardSize + cardOverlap * downsellEdgeCount
          : this.#rightMove.x

        new Node({
          schema: this.schema,
          rawEdges: this.schema.rawEdges,
          rawNode: nextNode,
          xPosition: this.xPosition + xToSum,
          yPosition: 0,
        })
          .assemble()
          .nextNode()
      }
    }

    return this
  }
}
