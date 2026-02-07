import { cn } from '@/shared/lib/classnames'

interface SideTabItemProps {
  selected: boolean
  onClick: () => void
  name: string
  value: string
  count?: number
}

export default function SideTabItem({ selected, onClick, name, value, count }: SideTabItemProps) {
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: <explanation>
    <li
      key={value}
      className={cn(
        'flex cursor-pointer justify-between rounded-[4px] py-3 pr-[7px] pl-[12px] font-medium text-sm transition-colors',
      )}
      aria-checked={selected}
      onClick={onClick}
    >
      <p
        className={cn(
          'font-semibold leading-[19px] hover:text-[#1C2024]',
          selected ? 'text-[#1C2024]' : 'text-[#80838D]',
        )}
      >
        {name}
      </p>
      {count && (
        <p
          className={cn(
            'rounded-[50px] bg-details-hover2 px-[5.5px] py-[3px] font-bold text-[#80838D] text-[9px] leading-normal',
          )}
        >
          {Number(count) > 9 ? count : `0${count}`}
        </p>
      )}
    </li>
  )
}
