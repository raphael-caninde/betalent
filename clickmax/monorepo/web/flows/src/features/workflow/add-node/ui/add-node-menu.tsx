import { Node } from '@/entities/workflow/ui/node'
import type { AddNodeOptions } from '@/features/workflow/add-node/lib/add-node-options'
import { getAddNodeOptions } from '@/features/workflow/add-node/lib/add-node-options'
import { cn } from '@/shared/lib/classnames'

export interface AddNodeMenuProps {
  onSelect(type: AddNodeOptions['type']): void
  className?: string
}

const addNodeOptions = getAddNodeOptions()

export function AddNodeMenu({ onSelect, className }: AddNodeMenuProps) {
  return (
    <ol className={cn('flex flex-col', className)}>
      {addNodeOptions.map((node) => (
        <Node.MenuItem
          key={node.type}
          onClick={() => onSelect(node.type)}
          className="flex items-center gap-4 border-b border-b-gray-100 px-3 py-4 transition-all ease-linear last:border-b-0 hover:bg-[#F8F9FA] [&>svg]:hover:text-gray-600"
        >
          <Node.Icon icon={node.icon} className="size-4 text-gray-400" />
          <p className="font-medium text-black-base text-xs">{node.name}</p>
        </Node.MenuItem>
      ))}
    </ol>
  )
}
