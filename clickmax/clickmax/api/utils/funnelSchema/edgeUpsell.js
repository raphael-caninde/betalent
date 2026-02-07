import Edge from './edge.js'

export default class EdgeUpsell extends Edge {
  constructor(params) {
    super(params)
    this.type = 'upsell'
    this.edge = Object.assign(this.edge, {
      sourceHandle: 'right',
      targetHandle: this.node.yPosition === 0 ? 'left' : 'bottom',
      isMiddleDownsell: !('edgeId' in this.node.bottomSource) && this.node.yPosition !== 0,
    })
  }

  assemble() {
    if (!this.rawEdge) {
      return this
    }

    if (this.node.yPosition === 0) {
      this.node.nextUpsellNodeId = this.rawEdge.toNodeId
    }

    Object.assign(this.node.rightSource, {
      edgeId: this.rawEdge.id,
      hidden: !this.rawEdge.toNodeId && !this.node.nextUpsellNodeId,
    })

    this.node.schema.edges.push(this.format())

    return this
  }
}
