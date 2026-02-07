import Edge from './edge.js'

export default class EdgeDownsell extends Edge {
  constructor(params) {
    super(params)
    this.type = 'downsell'
    this.edge = Object.assign(this.edge, {
      sourceHandle: 'bottom',
      targetHandle: 'left',
    })
  }

  assemble() {
    if (!this.rawEdge) {
      return this
    }

    Object.assign(this.node.bottomSource, { edgeId: this.rawEdge.id })
    Object.assign(this.node.rightSource, {
      hidden: !this.rawEdge.toNodeId && !this.node.nextUpsellNodeId,
    })

    this.node.schema.edges.push(this.format())

    return this
  }
}
