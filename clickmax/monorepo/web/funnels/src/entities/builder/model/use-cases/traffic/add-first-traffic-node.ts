import { createFirstTrafficNode } from '@/entities/builder/lib/traffic-node-helpers'

export class AddFirstTrafficNode {
  execute(pageId: string) {
    return {
      nodes: [createFirstTrafficNode({ pageId })],
      edges: [],
    }
  }
}
