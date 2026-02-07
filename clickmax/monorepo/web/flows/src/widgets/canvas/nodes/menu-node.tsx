import type { NodeProps } from 'reactflow'
import { Position } from 'reactflow'
import { Node } from '@/entities/workflow/ui/node'
import { useAddNewNode } from '@/features/workflow/add-node/lib/use-add-new-node'
import { AddNodeMenu } from '@/features/workflow/add-node/ui/add-node-menu'

export function MenuNode({ id }: NodeProps) {
  const { handleAddNewNode } = useAddNewNode({ id })

  return (
    <Node.Root className="flex-col gap-4">
      <Node.Menu>
        <Node.Handle id="left" type="target" position={Position.Left} className="!bg-primary-400" />

        <AddNodeMenu onSelect={(type) => void handleAddNewNode(type)} />
      </Node.Menu>
    </Node.Root>
  )
}
