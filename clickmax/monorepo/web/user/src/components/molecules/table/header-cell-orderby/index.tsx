import IconsAtoms from '@/components/atoms/icons'

type HeaderCellOrderByProps = {
  label: string
  name: string
  orderBy: string
  orderByMode: string
  onClick: () => void
}

export function HeaderCellOrderBy({
  label,
  name,
  orderBy,
  orderByMode,
  onClick,
}: HeaderCellOrderByProps) {
  return (
    <div className="flex items-center gap-2">
      <p className="text-left">{label}</p>
      <IconsAtoms.CaretUpDown
        data-type={orderBy === name ? orderByMode : 'none'}
        onClick={onClick}
        className="[&[data-type=asc]_.first-caret]:stroke-[#1F2123] [&[data-type=desc]_.last-caret]:stroke-[#1F2123]"
      />
    </div>
  )
}
