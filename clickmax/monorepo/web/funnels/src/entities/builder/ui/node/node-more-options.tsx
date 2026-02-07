import { Dropdown } from '@clickmax/ui'
import { Dots } from '@/shared/ui/icons'

export interface MoreOptions {
  id: string
  content: React.ReactNode
  onClick: () => void
}

interface NodeMoreOptionsProps {
  options: MoreOptions[]
}

export function NodeMoreOptions({ options }: NodeMoreOptionsProps) {
  return (
    <Dropdown.Root>
      <Dropdown.Trigger>
        <button
          type="button"
          className="nodrag flex h-7 w-7 cursor-pointer items-center justify-center rounded-full p-1"
        >
          <Dots className="stroke-neutral-dark" />
        </button>
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content
          sideOffset={8}
          align={'center'}
          alignOffset={-24}
          className="nodrag z-20 w-[257px] min-w-0 gap-0 rounded-[18px] border border-[#F4F5F5] bg-white p-2 shadow-dropdown"
        >
          {options.map(({ id, content, onClick }) => (
            <Dropdown.Item
              key={id}
              onClick={onClick}
              className="flex cursor-pointer items-center gap-2 rounded-xl px-3 py-2 font-inter font-normal text-neutral-dark text-sm transition-colors hover:bg-gray-100"
            >
              {content}
            </Dropdown.Item>
          ))}
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}
