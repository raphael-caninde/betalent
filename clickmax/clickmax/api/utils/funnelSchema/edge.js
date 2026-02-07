export default class Edge {
  rawEdge
  edge = {}

  constructor({ minify, node, type }) {
    this.minify = !!minify
    this.node = node
    this.type = type
    this.edge = Object.assign(this.edge, {
      source: this.node.rawNode.id,
    })
  }

  find() {
    this.rawEdge = this.node.rawEdges.find(({ fromNodeId, type }) =>
      fromNodeId === this.node.rawNode.id && type === this.type,
    )

    return this
  }

  format() {
    if (!this.rawEdge) {
      return
    }

    this.edge = Object.assign(this.edge, {
      id: this.rawEdge.id,
      target: this.rawEdge.toNodeId || this.node.nextUpsellNodeId,
    })

    if (!this.minify) {
      this.edge = Object.assign(this.edge, {
        data: {
          label: '-',
        },
      })
    }

    return this.edge
  }

  get nextNodeId() {
    return this.rawEdge.toNodeId
  }
}
