import { Input, Label } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import 'react-datepicker/dist/react-datepicker.css'
import { useTransition } from 'react'
import { DateRangePicker } from '@/components/atoms/date-range-picker'
import Icons from '@/components/atoms/icons'
import Switch from '@/components/atoms/switch'
import { transactionRecurrence } from '@/constants/transaction-recurrence'
import { transactionStatus } from '@/constants/transaction-status'
import { transactionType } from '@/constants/transaction-type'
import { useListTagsQuery } from '@/services/crm/use-crm-query'
import {
  useGetOffers,
  useGetProducts,
  useGetProjects,
  useGetUTMs,
} from '@/services/payments/use-payment-query'
import i18n from '@/shared/lib/i18n'
import SelectWithSearch from '@/shared/ui/select-with-search'
import SwitchGroup from '@/shared/ui/switch-group'
import {
  type CurrencyType,
  type SalesFilterKey,
  salesDrawerFiltersActions,
  salesDrawerFiltersStore,
  type TransactionRecurrence,
  type TransactionStatus,
  type TransactionType,
} from '@/store/ducks/sales-drawer-filters'
import { endOfDayUTC, startOfDayUTC, utcToLocalDate } from '@/utils/format-input-date'

export function useSalesFilterRenderer(filterName: SalesFilterKey) {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Products.Body.Filters', {
    returnObjects: true,
  })
  const tTransactionStatus = translations('Sales.Products.TransactionStatusOptions', {
    returnObjects: true,
  })
  const tTransactionRecurrence = translations('Sales.Products.TransactionRecurrenceOptions', {
    returnObjects: true,
  })
  const tTransactionType = translations('Sales.Products.TransactionTypeOptions', {
    returnObjects: true,
  })

  const transactionStatusOptions: { value: TransactionStatus; label: string }[] =
    transactionStatus.map((status) => ({
      value: status,
      label: tTransactionStatus[status],
    }))

  const transactionRecurrenceOptions: { value: TransactionRecurrence; label: string }[] =
    transactionRecurrence.map((status) => ({
      value: status,
      label: tTransactionRecurrence[status],
    }))

  const transactionTypeOptions: { value: TransactionType; label: string }[] = transactionType.map(
    (status) => ({
      value: status,
      label: tTransactionType[status],
    }),
  )

  const currencyOptions: { id: CurrencyType; name: string }[] = [
    { id: 'BRL', name: 'BRL' },
    { id: 'EUR', name: 'EUR' },
    { id: 'USD', name: 'USD' },
  ]

  const [_, startTransition] = useTransition()

  const locale = i18n.language

  const { data: tagsData } = useListTagsQuery()

  const { data: productsOptions } = useGetProducts()

  const { data: projectsOptions } = useGetProjects()

  const { data: offersOptions } = useGetOffers()

  const { data: utmsOptions } = useGetUTMs()

  const { salesFilters, drawerFilters } = useSnapshot(salesDrawerFiltersStore)

  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  const maxDateToPick = new Date()

  switch (filterName) {
    case 'lastBuyPeriod':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <div className="flex w-full items-center gap-2">
            <DateRangePicker
              maxDate={maxDateToPick}
              value={{
                startDate: salesFilters?.lastBuyPeriod?.from ?? null,
                endDate: salesFilters?.lastBuyPeriod?.to ?? null,
              }}
              onDateChange={({ startDate, endDate }) => {
                salesDrawerFiltersActions.setFilter('lastBuyPeriod', {
                  from: startDate ? startOfDayUTC(startDate) : undefined,
                  to: endDate ? endOfDayUTC(endDate) : undefined,
                })
              }}
            >
              <div className="flex w-full items-center gap-4">
                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.from}</Label>
                  <div className="relative flex">
                    <Input.Field
                      version="simple"
                      value={
                        salesFilters?.lastBuyPeriod?.from
                          ? utcToLocalDate(salesFilters.lastBuyPeriod.from).toLocaleDateString(
                              'pt-BR',
                            )
                          : ''
                      }
                      readOnly
                      placeholder={t.datePlaceholder}
                      className="cursor-pointer"
                    />
                    <Icons.CalenderV2 className="-translate-y-1/2 absolute top-1/2 right-2 size-4 cursor-pointer text-[#989EA4]" />
                  </div>
                </div>
                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.to}</Label>
                  <div className="relative flex">
                    <Input.Field
                      version="simple"
                      value={
                        salesFilters?.lastBuyPeriod?.to
                          ? utcToLocalDate(salesFilters.lastBuyPeriod.to).toLocaleDateString(
                              'pt-BR',
                            )
                          : ''
                      }
                      readOnly
                      placeholder={t.datePlaceholder}
                      className="cursor-pointer"
                    />
                    <Icons.CalenderV2 className="-translate-y-1/2 absolute top-1/2 right-2 size-4 cursor-pointer text-[#989EA4]" />
                  </div>
                </div>
              </div>
            </DateRangePicker>
          </div>
        </div>
      )

    case 'transactionPeriod':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <div className="flex w-full items-center gap-2">
            <DateRangePicker
              maxDate={maxDateToPick}
              value={{
                startDate: salesFilters?.transactionPeriod?.from ?? null,
                endDate: salesFilters?.transactionPeriod?.to ?? null,
              }}
              onDateChange={({ startDate, endDate }) => {
                salesDrawerFiltersActions.setFilter('transactionPeriod', {
                  from: startDate ? startOfDayUTC(startDate) : undefined,
                  to: endDate ? endOfDayUTC(endDate) : undefined,
                })
              }}
            >
              <div className="flex w-full items-center gap-4">
                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.from}</Label>
                  <div className="relative flex">
                    <Input.Field
                      version="simple"
                      value={
                        salesFilters?.transactionPeriod?.from
                          ? utcToLocalDate(salesFilters.transactionPeriod?.from).toLocaleDateString(
                              'pt-BR',
                            )
                          : ''
                      }
                      readOnly
                      placeholder={t.datePlaceholder}
                      className="cursor-pointer"
                    />
                    <Icons.CalenderV2 className="-translate-y-1/2 absolute top-1/2 right-2 size-4 cursor-pointer text-[#989EA4]" />
                  </div>
                </div>
                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.to}</Label>
                  <div className="relative flex">
                    <Input.Field
                      version="simple"
                      value={
                        salesFilters?.transactionPeriod?.to
                          ? utcToLocalDate(salesFilters.transactionPeriod.to).toLocaleDateString(
                              'pt-BR',
                            )
                          : ''
                      }
                      readOnly
                      placeholder={t.datePlaceholder}
                      className="cursor-pointer"
                    />
                    <Icons.CalenderV2 className="-translate-y-1/2 absolute top-1/2 right-2 size-4 cursor-pointer text-[#989EA4]" />
                  </div>
                </div>
              </div>
            </DateRangePicker>
          </div>
        </div>
      )

    case 'transactionPaidPeriod':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <div className="flex w-full items-center gap-2">
            <DateRangePicker
              maxDate={maxDateToPick}
              value={{
                startDate: salesFilters?.transactionPaidPeriod?.from ?? null,
                endDate: salesFilters?.transactionPaidPeriod?.to ?? null,
              }}
              onDateChange={({ startDate, endDate }) => {
                salesDrawerFiltersActions.setFilter('transactionPaidPeriod', {
                  from: startDate ? startOfDayUTC(startDate) : undefined,
                  to: endDate ? endOfDayUTC(endDate) : undefined,
                })
              }}
            >
              <div className="flex w-full items-center gap-4">
                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.from}</Label>
                  <div className="relative flex">
                    <Input.Field
                      version="simple"
                      value={
                        salesFilters?.transactionPaidPeriod?.from
                          ? utcToLocalDate(
                              salesFilters.transactionPaidPeriod?.from,
                            ).toLocaleDateString('pt-BR')
                          : ''
                      }
                      readOnly
                      placeholder={t.datePlaceholder}
                      className="cursor-pointer"
                    />
                    <Icons.CalenderV2 className="-translate-y-1/2 absolute top-1/2 right-2 size-4 cursor-pointer text-[#989EA4]" />
                  </div>
                </div>
                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.to}</Label>
                  <div className="relative flex">
                    <Input.Field
                      version="simple"
                      value={
                        salesFilters?.transactionPaidPeriod?.to
                          ? utcToLocalDate(
                              salesFilters.transactionPaidPeriod?.to,
                            ).toLocaleDateString('pt-BR')
                          : ''
                      }
                      readOnly
                      placeholder={t.datePlaceholder}
                      className="cursor-pointer"
                    />
                    <Icons.CalenderV2 className="-translate-y-1/2 absolute top-1/2 right-2 size-4 cursor-pointer text-[#989EA4]" />
                  </div>
                </div>
              </div>
            </DateRangePicker>
          </div>
        </div>
      )

    case 'contactName':
    case 'contactEmail':
    case 'contactDocument':
    case 'transactionShortenId':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <Input.Field
            id={filterName}
            version="simple"
            value={drawerFilters?.[filterName] ?? ''}
            onChange={(e) => {
              startTransition(() => {
                salesDrawerFiltersActions.setFilter(filterName, e.target.value)
                salesDrawerFiltersActions.setDrawerFilter(filterName, e.target.value)
              })
            }}
            placeholder={t.contactEmailPlaceholder}
          />
        </div>
      )

    case 'contactTags':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <SelectWithSearch
            items={
              tagsData?.map((tag) => ({
                id: tag.id,
                name: tag.name,
              })) ?? []
            }
            selectedItems={
              salesFilters?.contactTags?.map((tagId) => ({
                id: tagId,
                name: tagsData?.find((tag) => tag.id === tagId)?.name || '',
              })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              salesDrawerFiltersActions.setFilter(
                'contactTags',
                selectedItems.map((item) => item.id),
              )
              salesDrawerFiltersActions.setDrawerFilter(
                'contactTags',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.contactTagsPlaceholder}
            noItemsLabel={t.noItemsContactTags}
          />
        </div>
      )

    case 'valueOfLastPurchase':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <div className="flex w-full gap-2">
            <div className="flex w-full flex-col gap-2">
              <Label
                htmlFor="purchaseValueMin"
                className="font-semibold text-[#565C61] text-sm leading-[150%]"
              >
                {t.from}
              </Label>
              <Input.Field
                id="purchaseValueMin"
                placeholder={currencyFormatter.format(0)}
                version="simple"
                value={salesFilters?.valueOfLastPurchase?.min ?? ''}
                onChange={(e) => {
                  salesDrawerFiltersActions.setFilter('valueOfLastPurchase', {
                    ...salesFilters?.valueOfLastPurchase,
                    min: +e.target.value,
                  })
                  salesDrawerFiltersActions.setDrawerFilter('valueOfLastPurchase', {
                    ...drawerFilters?.valueOfLastPurchase,
                    min: +e.target.value,
                  })
                }}
              />
            </div>
            <div className="flex w-full flex-col gap-2">
              <Label
                htmlFor="purchaseValueFrom"
                className="font-semibold text-[#565C61] text-sm leading-[150%]"
              >
                {t.to}
              </Label>
              <Input.Field
                id="purchaseValueFrom"
                placeholder={currencyFormatter.format(0)}
                version="simple"
                value={drawerFilters?.valueOfLastPurchase?.max ?? ''}
                onChange={(e) => {
                  salesDrawerFiltersActions.setFilter('valueOfLastPurchase', {
                    ...salesFilters?.valueOfLastPurchase,
                    max: +e.target.value,
                  })
                  salesDrawerFiltersActions.setDrawerFilter('valueOfLastPurchase', {
                    ...drawerFilters?.valueOfLastPurchase,
                    max: +e.target.value,
                  })
                }}
              />
            </div>
          </div>
        </div>
      )

    case 'transactionStatus':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <SwitchGroup
            items={transactionStatusOptions}
            selectedItems={[...(salesFilters?.transactionStatus ?? [])]}
            onSelectItem={(selectedItems) => {
              salesDrawerFiltersActions.setDrawerFilter(
                'transactionStatus',
                selectedItems as TransactionStatus[],
              )
              salesDrawerFiltersActions.setFilter(
                'transactionStatus',
                selectedItems as TransactionStatus[],
              )
            }}
            onSelectAll={() => {
              salesDrawerFiltersActions.setDrawerFilter(
                'transactionStatus',
                transactionStatusOptions.map((option) => option.value),
              )
              salesDrawerFiltersActions.setFilter(
                'transactionStatus',
                transactionStatusOptions.map((option) => option.value),
              )
            }}
            onDeselectAll={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'transactionStatus')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'transactionStatus')
            }}
          />
        </div>
      )

    case 'projectIds':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <SelectWithSearch
            items={
              projectsOptions?.map((project) => ({
                id: project.id,
                name: project.name,
              })) ?? []
            }
            selectedItems={
              drawerFilters?.projectIds?.map((projectId) => ({
                id: projectId,
                name: projectsOptions?.find((project) => project.id === projectId)?.name || '',
              })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              salesDrawerFiltersActions.setFilter(
                'projectIds',
                selectedItems.map((item) => item.id),
              )
              salesDrawerFiltersActions.setDrawerFilter(
                'projectIds',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.projectIdsPlaceholder}
            noItemsLabel={t.noItemsProjects}
          />
        </div>
      )

    case 'offerIds':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <SelectWithSearch
            items={
              offersOptions?.map((offer) => ({
                id: offer.id,
                name: offer.name,
              })) ?? []
            }
            selectedItems={
              drawerFilters?.offerIds?.map((offerId) => ({
                id: offerId,
                name: offersOptions?.find((offer) => offer.id === offerId)?.name || '',
              })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              salesDrawerFiltersActions.setDrawerFilter(
                'offerIds',
                selectedItems.map((item) => item.id),
              )
              salesDrawerFiltersActions.setFilter(
                'offerIds',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.offerIdsPlaceholder}
            noItemsLabel={t.noItemsOffers}
          />
        </div>
      )
    case 'productIds':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <SelectWithSearch
            items={
              productsOptions?.map((product) => ({
                id: product.id,
                name: product.name,
              })) ?? []
            }
            selectedItems={
              drawerFilters?.productIds?.map((productId) => ({
                id: productId,
                name: productsOptions?.find((product) => product.id === productId)?.name || '',
              })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              salesDrawerFiltersActions.setDrawerFilter(
                'productIds',
                selectedItems.map((item) => item.id),
              )
              salesDrawerFiltersActions.setFilter(
                'productIds',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.productPlaceholder}
            noItemsLabel={t.noItemsProducts}
          />
        </div>
      )

    case 'transactionRecurrence':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <div className="flex w-full items-center justify-start gap-6">
            <div className="flex w-full flex-col gap-4">
              {transactionRecurrenceOptions.map(({ label, value }) => (
                <div key={value} className="flex items-center gap-4">
                  <Switch
                    id={`${value}-label`}
                    enabled={salesFilters.transactionRecurrence === value}
                    onChange={(enabled) => {
                      salesDrawerFiltersActions.setDrawerFilter(
                        'transactionRecurrence',
                        enabled ? value : undefined,
                      )
                      salesDrawerFiltersActions.setFilter(
                        'transactionRecurrence',
                        enabled ? value : undefined,
                      )
                    }}
                    size="small"
                  />
                  <Label
                    htmlFor={`${value}-label`}
                    className="cursor-pointer font-inter font-normal text-[#1F2123] text-sm leading-[150%]"
                  >
                    {label}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        </div>
      )

    case 'transactionType':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <SwitchGroup
            items={transactionTypeOptions}
            selectedItems={[...(salesFilters?.transactionType ?? [])]}
            onSelectItem={(selectedItems) => {
              salesDrawerFiltersActions.setDrawerFilter(
                'transactionType',
                selectedItems as TransactionType[],
              )
              salesDrawerFiltersActions.setFilter(
                'transactionType',
                selectedItems as TransactionType[],
              )
            }}
            onSelectAll={() => {
              salesDrawerFiltersActions.setDrawerFilter(
                'transactionType',
                transactionTypeOptions.map((option) => option.value),
              )
              salesDrawerFiltersActions.setFilter(
                'transactionType',
                transactionTypeOptions.map((option) => option.value),
              )
            }}
            onDeselectAll={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'transactionType')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'transactionType')
            }}
          />
        </div>
      )

    case 'utmSource':
      return (
        <div className="flex flex-col gap-1.5">
          <Label className="font-inter font-semibold text-[#565C61] text-xs"> {t.utmSource} </Label>{' '}
          <SelectWithSearch
            items={
              utmsOptions?.utmSource
                ?.filter((utm) => utm.trim() !== '')
                .map((utm) => ({ id: utm, name: utm })) ?? []
            }
            selectedItems={
              drawerFilters?.utmSource
                ?.filter((utm) => utm.trim() !== '')
                .map((utmId) => ({
                  id: utmId,
                  name: utmsOptions?.utmSource?.find((utm) => utm === utmId) || '',
                })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              salesDrawerFiltersActions.setDrawerFilter(
                'utmSource',
                selectedItems.map((item) => item.id),
              )
              salesDrawerFiltersActions.setFilter(
                'utmSource',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.placeholderUTMs}
            noItemsLabel={t.noItemsUTMs}
          />{' '}
        </div>
      )

    case 'utmCampaign':
      return (
        <div className="flex flex-col gap-1.5">
          <Label className="font-inter font-semibold text-[#565C61] text-xs">
            {' '}
            {t.utmCampaign}{' '}
          </Label>{' '}
          <SelectWithSearch
            items={
              utmsOptions?.utmCampaign
                ?.filter((utm) => utm.trim() !== '')
                .map((utm) => ({ id: utm, name: utm })) ?? []
            }
            selectedItems={
              drawerFilters?.utmCampaign
                ?.filter((utm) => utm.trim() !== '')
                .map((utmId) => ({
                  id: utmId,
                  name: utmsOptions?.utmCampaign?.find((utm) => utm === utmId) || '',
                })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              salesDrawerFiltersActions.setDrawerFilter(
                'utmCampaign',
                selectedItems.map((item) => item.id),
              )
              salesDrawerFiltersActions.setFilter(
                'utmCampaign',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.placeholderUTMs}
            noItemsLabel={t.noItemsUTMs}
          />{' '}
        </div>
      )

    case 'utmContent':
      return (
        <div className="flex flex-col gap-1.5">
          <Label className="font-inter font-semibold text-[#565C61] text-xs">
            {' '}
            {t.utmContent}{' '}
          </Label>{' '}
          <SelectWithSearch
            items={
              utmsOptions?.utmContent
                ?.filter((utm) => utm.trim() !== '')
                .map((utm) => ({ id: utm, name: utm })) ?? []
            }
            selectedItems={
              drawerFilters?.utmContent
                ?.filter((utm) => utm.trim() !== '')
                .map((utmId) => ({
                  id: utmId,
                  name: utmsOptions?.utmContent?.find((utm) => utm === utmId) || '',
                })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              salesDrawerFiltersActions.setDrawerFilter(
                'utmContent',
                selectedItems.map((item) => item.id),
              )
              salesDrawerFiltersActions.setFilter(
                'utmContent',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.placeholderUTMs}
            noItemsLabel={t.noItemsUTMs}
          />{' '}
        </div>
      )

    case 'utmTerm':
      return (
        <div className="flex flex-col gap-1.5">
          <Label className="font-inter font-semibold text-[#565C61] text-xs"> {t.utmTerm} </Label>{' '}
          <SelectWithSearch
            items={
              utmsOptions?.utmTerm
                ?.filter((utm) => utm.trim() !== '')
                .map((utm) => ({ id: utm, name: utm })) ?? []
            }
            selectedItems={
              drawerFilters?.utmTerm
                ?.filter((utm) => utm.trim() !== '')
                .map((utmId) => ({
                  id: utmId,
                  name: utmsOptions?.utmTerm?.find((utm) => utm === utmId) || '',
                })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              salesDrawerFiltersActions.setDrawerFilter(
                'utmTerm',
                selectedItems.map((item) => item.id),
              )
              salesDrawerFiltersActions.setFilter(
                'utmTerm',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.placeholderUTMs}
            noItemsLabel={t.noItemsUTMs}
          />{' '}
        </div>
      )

    case 'utmMedium':
      return (
        <div className="flex flex-col gap-1.5">
          <Label className="font-inter font-semibold text-[#565C61] text-xs"> {t.utmMedium} </Label>{' '}
          <SelectWithSearch
            items={
              utmsOptions?.utmMedium
                ?.filter((utm) => utm.trim() !== '')
                .map((utm) => ({ id: utm, name: utm })) ?? []
            }
            selectedItems={
              drawerFilters?.utmMedium
                ?.filter((utm) => utm.trim() !== '')
                .map((utmId) => ({
                  id: utmId,
                  name: utmsOptions?.utmMedium?.find((utm) => utm === utmId) || '',
                })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              salesDrawerFiltersActions.setDrawerFilter(
                'utmMedium',
                selectedItems.map((item) => item.id),
              )
              salesDrawerFiltersActions.setFilter(
                'utmMedium',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.placeholderUTMs}
            noItemsLabel={t.noItemsUTMs}
          />{' '}
        </div>
      )

    case 'currency':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t[filterName]}
          </Label>
          <SelectWithSearch
            items={
              currencyOptions?.map((currency) => ({
                id: currency.id,
                name: currency.name,
              })) ?? []
            }
            selectedItems={
              drawerFilters?.currency?.map((currencyId) => ({
                id: currencyId,
                name: currencyOptions?.find((currency) => currency.id === currencyId)?.name || '',
              })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              salesDrawerFiltersActions.setDrawerFilter(
                'currency',
                selectedItems.map((item) => item.id as CurrencyType),
              )
              salesDrawerFiltersActions.setFilter(
                'currency',
                selectedItems.map((item) => item.id as CurrencyType),
              )
            }}
            placeholder={t.placeholderSelect}
          />
        </div>
      )

    default:
      return null
  }
}
