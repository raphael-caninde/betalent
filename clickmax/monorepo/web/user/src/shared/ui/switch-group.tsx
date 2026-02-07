import { Label } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import Switch from '@/components/atoms/switch'

interface SwitchGroupItem {
  label: string
  value: string
}

interface SwitchGroupProps {
  items: SwitchGroupItem[]
  selectedItems?: string[]
  onSelectItem: (selectedItems: string[]) => void
  onSelectAll: () => void
  onDeselectAll: () => void
}

export default function SwitchGroup({
  items,
  selectedItems = [],
  onSelectAll,
  onDeselectAll,
  onSelectItem,
}: SwitchGroupProps) {
  const { t: translations } = useTranslation()
  const t = translations('SwitchGroup', {
    returnObjects: true,
  })

  return (
    <div className="flex flex-col gap-6">
      <div className="flex w-full items-center justify-start gap-6">
        <button
          type="button"
          onClick={onSelectAll}
          className="cursor-pointer font-medium text-[#03A0F0] text-sm leading-[120%]"
        >
          {t.selectAll}
        </button>
        <button
          type="button"
          onClick={onDeselectAll}
          className="cursor-pointer font-medium text-[#03A0F0] text-sm leading-[120%]"
        >
          {t.deselectAll}
        </button>
      </div>
      {items.map((option) => {
        return (
          <div key={option.value} className="flex w-full items-center gap-2">
            <Switch
              id={`${option.value}-switch`}
              onChange={() => {
                const exists = selectedItems.includes(option.value)
                const newStatus = exists
                  ? selectedItems.filter((s) => s !== option.value)
                  : [...selectedItems, option.value]
                onSelectItem(newStatus)
              }}
              enabled={selectedItems.includes(option.value)}
              hasIcon
              size="small"
            />
            <Label
              htmlFor={`${option.value}-switch`}
              className="cursor-pointer font-inter font-normal text-[#1F2123] text-sm leading-[150%]"
            >
              {option.label}
            </Label>
          </div>
        )
      })}
    </div>
  )
}
