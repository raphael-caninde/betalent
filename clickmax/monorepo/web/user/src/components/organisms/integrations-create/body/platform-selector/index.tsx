import { Label, SectionBox, Select } from '@clickmax/ui'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'
import { openIntegrationsGuideModal } from '@/store/modals/open-modals'

interface PlatformSelectorProps {
  typeIntegration: string
  platformValue: string
  setPlatformValue: (value: string) => void
  items: Array<{ id: string; value: string }>
  title: string
  subtitle: string
  label: string
  placeholder: string
  errors: any
  disabled?: boolean
}

export default function PlatformSelector({
  typeIntegration,
  platformValue,
  setPlatformValue,
  items,
  title,
  subtitle,
  label,
  placeholder,
  errors,
  disabled = false,
}: PlatformSelectorProps) {
  return (
    <SectionBox.Assembled title={title} subtitle={subtitle} rootClassName="py-8">
      <div className="mb-10 flex flex-col gap-4">
        <Label htmlFor="platform" className="flex w-full items-center gap-1 font-medium">
          {label} <small className="text-base text-primary-800">*</small>
        </Label>
        <Select.Root
          id="platform"
          items={items}
          onSelectedItemChange={({ selectedItem }) => {
            if (selectedItem) {
              if (typeIntegration === 'circle') {
                void openIntegrationsGuideModal({
                  selectedPlatform: selectedItem?.value || '',
                })
              }
              setPlatformValue(selectedItem.value)
            }
          }}
        >
          <div className="relative">
            <Select.Button
              disabled={disabled || platformValue !== ''}
              placeholder={placeholder}
              hasError={'trigger' in errors}
              className={cn(
                'flex h-[48px] items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
              )}
            >
              {({ isOpen, selectedItem, placeholder }) => {
                return (
                  <>
                    <p className="font-medium text-sm">
                      {selectedItem ? selectedItem?.id : placeholder}
                    </p>
                    <Icons.ArrowDown
                      width={16}
                      height={16}
                      className={cn(
                        'stroke-[#565C61]',
                        !isOpen
                          ? 'rotate-0 transition-transform'
                          : 'rotate-180 transition-transform',
                      )}
                    />
                  </>
                )
              }}
            </Select.Button>
            <Select.List className="mt-2 max-h-[250px] rounded-3xl border bg-white p-0">
              {({ highlightedIndex, getItemProps, items }) =>
                items.map((item, index) => (
                  <li
                    className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                    key={item.value}
                    data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                    {...getItemProps({
                      item: { id: item.value, value: item.value },
                      index,
                    })}
                  >
                    <div className="w-full text-start">
                      <p className="font-semibold text-heading text-sm">{item.id}</p>
                    </div>
                  </li>
                ))
              }
            </Select.List>
          </div>
        </Select.Root>
      </div>
    </SectionBox.Assembled>
  )
}
