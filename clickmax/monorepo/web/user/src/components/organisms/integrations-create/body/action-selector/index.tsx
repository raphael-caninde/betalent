import { Label, SectionBox, Select } from '@clickmax/ui'
import Icons from '@/components/atoms/icons'
import Switch from '@/components/atoms/switch'
import { cn } from '@/shared/lib/classnames'

interface ActionSelectorProps {
  typeIntegration: string
  typeIntegrationFormatted: string
  items: Array<{ id: string; value: string }>
  onTriggerChange: (value: string) => void
  setValue: (name: string, value: any) => void
  watch: (name: string) => any
  funnelsData?: Array<{ id: string; value: string }>
  errors: any
  t: any
}

export default function ActionSelector({
  typeIntegration,
  typeIntegrationFormatted,
  items,
  onTriggerChange,
  setValue,
  watch,
  funnelsData = [],
  errors,
  t,
}: ActionSelectorProps) {
  const trigger = watch('trigger')

  const shouldShowActiveIntegrationSwitch =
    typeIntegration !== 'activecampaignout' && typeIntegration !== 'notadoinfoprodutor'

  return (
    <SectionBox.Assembled
      title={t.In.WebHook.InitialAction.title}
      subtitle={`${t.In.WebHook.InitialAction.subtitle} ${typeIntegrationFormatted}`}
      rootClassName="py-8"
    >
      <div className="mb-10 flex flex-col gap-4">
        <div className="mb-10 flex flex-col gap-4">
          <Label htmlFor="trigger" className="flex w-full items-center gap-1 font-medium">
            {t.In.WebHook.InitialAction.label}{' '}
            <small className="text-base text-primary-800">*</small>
          </Label>
          <Select.Root
            id="trigger"
            items={items}
            onSelectedItemChange={({ selectedItem }) => {
              if (selectedItem) {
                const triggerValue = selectedItem.value
                setValue('trigger', triggerValue)
                onTriggerChange(triggerValue)
              }
            }}
          >
            <div className="relative">
              <Select.Button
                placeholder={t.selectPlaceholder}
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
                        item: {
                          id: item.value,
                          value: item.value,
                        },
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

        {typeIntegration === 'activecampaignout' && trigger === 'LEAD_CREATED' && (
          <div className="mb-10 flex flex-col gap-4">
            <Label htmlFor="funnelId" className="flex w-full items-center gap-1 font-medium">
              {t.In.funnels} <small className="text-base text-primary-800">*</small>
            </Label>
            <Select.Root
              id="funnelId"
              items={funnelsData}
              onSelectedItemChange={({ selectedItem }) => {
                if (selectedItem) {
                  setValue('funnelId', selectedItem.value)
                }
              }}
            >
              <div className="relative">
                <Select.Button
                  placeholder={t.selectPlaceholder}
                  hasError={'funnelId' in errors}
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
                          item: {
                            id: item.value,
                            value: item.value,
                          },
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
        )}

        {shouldShowActiveIntegrationSwitch && (
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="active" className="font-medium">
                {t.In.WebHook.InitialAction.switchlabel}
              </Label>
              <p className="font-medium text-gray-500 text-xs">
                {t.In.WebHook.InitialAction.labelsubtitle}
              </p>
            </div>
            <Switch
              id="active"
              enabled={watch('active')}
              onChange={(e) => {
                setValue('active', e)
              }}
            />
          </div>
        )}
      </div>
    </SectionBox.Assembled>
  )
}
