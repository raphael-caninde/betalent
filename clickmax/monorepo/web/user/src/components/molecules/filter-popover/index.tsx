import { Dropdown } from '@clickmax/ui'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

interface FilterPopoverProps {
  name: string
  value: string
  children: React.ReactNode
  className?: string
  onRemove: () => void
}

export default function FilterPopover({
  name,
  value,
  children,
  className,
  onRemove,
}: FilterPopoverProps) {
  return (
    <Dropdown.Root>
      <button
        type="button"
        className="flex items-center justify-center gap-[6px] rounded-full border border-[#00000014] bg-white px-2 py-1"
      >
        <Dropdown.Trigger>
          <span className="inline-flex items-center gap-1 font-inter font-medium text-[#989EA4] text-[10px] leading-[120%] tracking-normal">
            {name} <span className="text-[#00AEFF]">{value}</span>{' '}
            <Icons.ChevronDown className="size-2 stroke-[#00AEFF]" />
          </span>
        </Dropdown.Trigger>

        <div className="flex h-4 w-px rounded-full bg-[#000000]/10" />

        <Icons.X className="size-4 cursor-pointer stroke-[#989EA4]" onClick={onRemove} />
      </button>

      <Dropdown.Portal>
        <Dropdown.Content
          arrowPadding={500}
          sideOffset={5}
          className={cn('flex rounded-[18px] p-6', className)}
        >
          {children}
          <Dropdown.Arrow className="fill-white" />
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  )
}
