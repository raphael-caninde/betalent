import { Input, Label, SectionBox, Select, Skeleton } from '@clickmax/ui'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

interface NotaDoInfoprodutorSettingsProps {
  bearerToken: string
  setValue: (name: string, value: any) => void
  companiesData: Array<{ id: string; value: string }>
  isCompaniesRequestSuccess: boolean
  isCompaniesRequestError: boolean
  isCompaniesRequestPending: boolean
  onTokenChange: (token: string) => void
  errors: any
  t: any
}

export default function NotaDoInfoprodutorSettings({
  bearerToken,
  setValue,
  companiesData,
  isCompaniesRequestSuccess,
  isCompaniesRequestError,
  isCompaniesRequestPending,
  onTokenChange,
  errors,
  t,
}: NotaDoInfoprodutorSettingsProps) {
  return (
    <SectionBox.Assembled title={t.setting} subtitle={t.settingDescription} rootClassName="py-8">
      <Label htmlFor="bearerToken" className="cm-label mb-4 font-medium">
        {t.Out.token}
        <small className="text-base text-primary-800">*</small>
      </Label>
      <div className="mb-10 flex-col">
        <div className="mb-4 flex w-full items-center">
          <Input.Adornment className="cm-input-medium cm-input-solid-primary rounded-r-none rounded-l-[32px] border-r-0 bg-white px-6 py-4">
            Bearer
          </Input.Adornment>
          <Input.Field
            id="bearerToken"
            className="rounded-l-none shadow-none"
            placeholder={t.Out.tokenPlaceholder}
            error={'bearerToken' in errors}
            onChange={(e) => {
              const token = e.target.value
              setValue('bearerToken', token)
              onTokenChange(token)
            }}
          />
        </div>

        {(isCompaniesRequestError || !companiesData.length) &&
          !isCompaniesRequestPending &&
          bearerToken && <p className="text-red-500">{t.Out.invalidToken}</p>}
      </div>

      {isCompaniesRequestPending && (
        <div className="mb-10 flex flex-col gap-4">
          <Skeleton className="h-4 w-20 rounded-full" />
          <Skeleton className="h-12 w-full rounded-full" />
        </div>
      )}

      {isCompaniesRequestSuccess && companiesData.length > 0 && (
        <div className="mb-10 flex flex-col gap-4">
          <Label htmlFor="empresaUuid" className="flex w-full items-center gap-1 font-medium">
            {t.In.WebHook.InitialAction.company}{' '}
            <small className="text-base text-primary-800">*</small>
          </Label>
          <Select.Root
            id="empresaUuid"
            items={companiesData}
            onSelectedItemChange={({ selectedItem }) => {
              if (selectedItem) {
                setValue('empresaUuid', selectedItem.value)
              }
            }}
          >
            <div className="relative">
              <Select.Button
                placeholder={t.selectPlaceholder}
                hasError={'empresaUuid' in errors}
                disabled={!companiesData.length}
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
