import { Icons } from '@clickmax/ui'

interface BadgeFilterProps {
  item: { name: string }
  onClick: () => void
  type: any
}

export default function BadgeFilter({ item, onClick, type }: BadgeFilterProps) {
  return (
    <div className="flex items-center gap-2 rounded-full bg-gray-100 px-4 py-2">
      <button type="button" onClick={onClick}>
        <Icons.Close width={8} height={8} className="stroke-gray-500" />
      </button>
      <p className="font-bold text-[10px] text-gray-500 uppercase leading-[160%]">
        {type} {item.name}
      </p>
    </div>
  )
}
