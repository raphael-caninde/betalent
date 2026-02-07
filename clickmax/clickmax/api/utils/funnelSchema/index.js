import Node from './node.js'

export default function() {
  return class FunnelSchema {
    #minify = false

    #firstNodeId

    nodes
    edges
    rawNodes
    rawEdges

    constructor({
      minify,
      firstNodeId,
      nodes,
      edges,
      rawNodes,
      rawEdges,
    }) {
      if (!firstNodeId) {
        throw new Error('firstNodeId must be defined')
      }

      if (!rawNodes) {
        throw new Error('rawNodes must be defined')
      }

      if (!rawEdges) {
        throw new Error('rawEdges must be defined')
      }

      this.#minify = !!minify
      this.nodes = nodes || []
      this.edges = edges || []
      this.#firstNodeId = firstNodeId
      this.rawNodes = rawNodes
      this.rawEdges = rawEdges
    }

    format() {
      return { edges: this.edges, nodes: this.nodes }
    }

    assemble() {
      const rawNode = this.rawNodes.find(({ id }) => id === this.#firstNodeId)
      if (!rawNode) {
        return
      }

      new Node({
        minify: this.#minify,
        schema: this,
        rawEdges: this.rawEdges,
        rawNode,
        firstNode: true,
      })
        .assemble()
        .nextNode()

      return this
    }

    async attachData() {}
  }
}
