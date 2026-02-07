import type { ListFlows2xxDataItem } from '@clickmax/flows-sdk'
import type { PossibleNode } from '@/shared/model/node-contracts'

export class GetAvailableWorkflows {
  execute({
    workflows,
    nodes,
  }: {
    workflows: Array<ListFlows2xxDataItem> | undefined
    nodes: Array<PossibleNode>
  }) {
    const usedFlows = nodes.map((node) => node.data.workflowId)

    const availableWorkflows = workflows?.filter((flow) => !usedFlows.includes(flow.id))

    return availableWorkflows
  }
}
