import { Input, Label, SectionBox, Select, Skeleton } from '@clickmax/ui'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

interface ActiveCampaignSettingsProps {
  apiKey: string
  apiUrl: string
  setValue: (name: string, value: any) => void
  trigger: string
  listsActiveCampaignData: Array<{ id: string; value: string }>
  isActiveCampaignRequestSuccess: boolean
  isActiveCampaignRequestError: boolean
  isActiveCampaignRequestPending: boolean
  onApiChange: () => void
  errors: any
  t: any
}

export default function ActiveCampaignSettings({
  apiKey,
  apiUrl,
  setValue,
  trigger,
  listsActiveCampaignData,
  isActiveCampaignRequestSuccess,
  isActiveCampaignRequestError,
  isActiveCampaignRequestPending,
  onApiChange,
  errors,
  t,
}: ActiveCampaignSettingsProps) {
  return (
    <SectionBox.Assembled title={t.setting} subtitle={t.settingDescription} rootClassName="py-8">
      <div className="mb-10 flex flex-col gap-4">
        <Label htmlFor="apiUrl" className="font-medium">
          {t.In.apiUrl}
        </Label>
        <Input.Field
          id="apiUrl"
          placeholder={t.In.apiUrlPlaceholder}
          error={'apiUrl' in errors}
          onChange={(e) => {
            const value = e.target.value
            setValue('apiUrl', value)

            if (apiKey && value) {
              onApiChange()
            }
          }}
        />
      </div>
      <div className="mb-10 flex flex-col gap-4">
        <div className="flex flex-col gap-4">
          <Label htmlFor="apiKey" className="font-medium">
            {t.In.apiKey}
          </Label>
          <Input.Field
            id="apiKey"
            placeholder={t.In.apiKeyPlaceholder}
            error={'apiKey' in errors}
            onChange={(e) => {
              const value = e.target.value
              setValue('apiKey', value)

              if (value && apiUrl) {
                onApiChange()
              }
            }}
          />

          {trigger === 'LEAD_CREATED' &&
            apiKey &&
            apiUrl &&
            (isActiveCampaignRequestError || !listsActiveCampaignData.length) &&
            !isActiveCampaignRequestPending && (
              <p className="text-red-500">{t.In.invalidKeyOrUrl}</p>
            )}
        </div>
      </div>

      {trigger === 'LEAD_CREATED' && isActiveCampaignRequestPending && (
        <div className="mb-10 flex flex-col gap-4">
          <Skeleton className="h-4 w-14 rounded-full" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      )}

      {trigger === 'LEAD_CREATED' &&
        isActiveCampaignRequestSuccess &&
        listsActiveCampaignData.length > 0 && (
          <div className="mb-10 flex flex-col gap-4">
            <Label htmlFor="listId" className="flex w-full items-center gap-1 font-medium">
              {t.In.listsActiveCampaign} <small className="text-base text-primary-800">*</small>
            </Label>
            <Select.Root
              id="listId"
              items={listsActiveCampaignData}
              onSelectedItemChange={({ selectedItem }) => {
                if (selectedItem) {
                  setValue('listId', selectedItem.value)
                }
              }}
            >
              <div className="relative">
                <Select.Button
                  placeholder={t.selectPlaceholder}
                  hasError={'listId' in errors}
                  disabled={!listsActiveCampaignData.length}
                  className={cn(
                    'flex h-12 items-center gap-4 rounded-full border border-[#B7C2D2] p-6 text-sm',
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
    </SectionBox.Assembled>
  )
}
