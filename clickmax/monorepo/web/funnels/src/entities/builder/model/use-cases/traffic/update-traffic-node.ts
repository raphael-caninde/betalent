import { updateNode } from '@/entities/builder/lib/node-helpers'
import type { TrafficNode } from '@/shared/model/node-contracts'
import type { BuilderNodes } from '../../builder-store.js'

export class UpdateTrafficNode {
  execute(id: string, data: DeepPartial<TrafficNode>, nodes: BuilderNodes) {
    return updateNode(id, data, nodes)
  }
}
