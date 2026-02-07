import { cn } from '@/shared/lib/classnames'
import { Plus, PlusV2 } from '@/shared/ui/icons'

interface NodeTypeCardProps {
  name: string
  description: string
  selected?: boolean
  iconContainerClassName?: string
  icon?: React.ReactNode
  onSelect?: () => void
  onChangeClick?: () => void
}

export function NodeTypeOption({
  name,
  description,
  selected,
  icon,
  iconContainerClassName,
  onChangeClick,
  onSelect,
}: NodeTypeCardProps) {
  return (
    <div
      role={selected ? undefined : 'button'}
      className={cn(
        'group flex w-full items-center gap-3 rounded-xl border border-transparent p-3 text-left transition-colors',
        {
          'bg-[#D2FA87]': selected,
          'cursor-pointer hover:bg-[#00000005]': !selected,
        },
      )}
      onClick={onSelect}
      onKeyDown={onSelect}
    >
      <div
        className={cn(
          'relative flex items-center justify-center rounded-full border border-transparent bg-[#f5f5f5] p-2.5 text-neutral-ultra-dark transition-colors group-hover:border-[#ffffff29] group-hover:bg-neutral-ultra-dark group-hover:text-primary-v2 group-hover:shadow-button',
          iconContainerClassName,
        )}
      >
        {icon ? icon : <Plus />}
      </div>

      <div>
        <p className="font-inter font-medium text-neutral-ultra-dark text-sm leading-[21px]">
          {name}
        </p>
        <p className="mt-[2px] font-inter font-normal text-[10px] text-neutral-base leading-[15px]">
          {description}
        </p>
      </div>

      <div>
        <PlusV2 />
      </div>

      {selected && (
        <div className="ml-auto self-start">
          <p
            onKeyDown={(e) => {
              e.stopPropagation()
              onChangeClick?.()
            }}
            className="font-semibold text-[13px] text-primary-800"
            onClick={(e) => {
              e.stopPropagation()
              onChangeClick?.()
            }}
          >
            Mudar
          </p>
        </div>
      )}
    </div>
  )
}
