import { Button, Input, Label } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import { useSheet } from '@/hook/use-sheet'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import {
  type CurrencyType,
  salesDrawerFiltersActions,
  type TransactionRecurrence,
  type TransactionStatus,
  type TransactionType,
} from '@/store/ducks/sales-drawer-filters'
import 'react-datepicker/dist/react-datepicker.css'
import { Sliders } from '@phosphor-icons/react'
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
import { AccordionFilter } from '@/shared/ui/accordion-filter'
import { ChevronLeft } from '@/shared/ui/icons'
import { LatestDateRangesPicker } from '@/shared/ui/latest-date-range'
import SelectWithSearch from '@/shared/ui/select-with-search'
import SwitchGroup from '@/shared/ui/switch-group'
import { salesDrawerFiltersStore } from '@/store/ducks/sales-drawer-filters'
import { endOfDayUTC, startOfDayUTC, utcToLocalDate } from '@/utils/format-input-date'

export const SalesFiltersDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()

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

  const locale = i18n.language

  const { salesFilters, drawerFilters } = useSnapshot(salesDrawerFiltersStore)

  const [_, startTransition] = useTransition()

  const { data: tagsData } = useListTagsQuery()

  const { data: productsOptions } = useGetProducts()

  const { data: projectsOptions } = useGetProjects()

  const { data: offersOptions } = useGetOffers()

  const { data: utmsOptions } = useGetUTMs()

  const handleClose = () => close()

  const onSubmit = async () => {
    salesDrawerFiltersActions.applyDrawerFilters()
    handleClose()
  }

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

  const utmFields = [
    { key: 'utmSource', label: t.utmSource },
    { key: 'utmMedium', label: t.utmMedium },
    { key: 'utmCampaign', label: t.utmCampaign },
    { key: 'utmTerm', label: t.utmTerm },
    { key: 'utmContent', label: t.utmContent },
  ] as const

  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  const maxDateToPick = new Date()

  const getPeriodRange = (fromDate?: Date, toDate?: Date): string | undefined => {
    if (!fromDate || !toDate) return undefined
    return `${t.from} ${fromDate.toLocaleDateString('pt-BR')} ${t.to} ${toDate.toLocaleDateString('pt-BR')}`
  }

  const getValueRange = (fromValue?: number, toValue?: number): string | undefined => {
    if (!fromValue && !toValue) return undefined

    const parts = []

    if (fromValue)
      parts.push(
        `${t.from} ${fromValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`,
      )
    if (toValue)
      parts.push(
        `${t.to} ${toValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`,
      )

    return parts.join(' ')
  }

  const getSelectedFiltersQuantity = (quantity?: number) => {
    if (!quantity) return ''
    return quantity > 1 ? `${quantity} ${t.selecteds}` : `${quantity} ${t.selected}`
  }

  const cleanFilters = () => {
    salesDrawerFiltersActions.reset()
    handleClose()
  }

  return (
    <Sheet open={visible} onOpenChange={handleClose}>
      <SheetContent
        side="right"
        className="z-50 flex h-full w-full max-w-[90%] flex-col gap-6 px-6 sm:max-w-[404px]"
      >
        <SheetHeader>
          <button
            type="button"
            onClick={close}
            className="flex items-center gap-2 font-manrope font-semibold text-gray-500 text-xs leading-[120%]"
          >
            <ChevronLeft className="text-gray-500" /> {t.goBack}
          </button>
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-[#1C2024] p-2 shadow-inner">
              <Sliders size={16} color="#FCFCFD" weight="bold" className="-rotate-90" />
            </div>
            <SheetTitle className="font-bold">{t.titleDrawer}</SheetTitle>
          </div>
          <div className="h-[1px] w-full bg-[#edefef]" />
        </SheetHeader>

        <div className="flex flex-col gap-7">
          <AccordionFilter
            appearance="block"
            label={t.lastBuyPeriod}
            value="last-buy-period"
            selectedFilters={
              (salesFilters.lastBuyPeriod?.from || salesFilters.lastBuyPeriod?.to) &&
              getPeriodRange(
                salesFilters.lastBuyPeriod?.from
                  ? utcToLocalDate(salesFilters.lastBuyPeriod.from)
                  : undefined,
                salesFilters.lastBuyPeriod?.to
                  ? utcToLocalDate(salesFilters.lastBuyPeriod.to)
                  : undefined,
              )
            }
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'lastBuyPeriod')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'lastBuyPeriod')
            }}
          >
            <div className="flex w-full flex-col gap-4">
              <div className="flex w-full items-center gap-2">
                <DateRangePicker
                  maxDate={maxDateToPick}
                  value={{
                    startDate: drawerFilters?.lastBuyPeriod?.from
                      ? utcToLocalDate(drawerFilters.lastBuyPeriod.from)
                      : null,
                    endDate: drawerFilters?.lastBuyPeriod?.to
                      ? utcToLocalDate(drawerFilters.lastBuyPeriod.to)
                      : null,
                  }}
                  onDateChange={({ startDate, endDate }) => {
                    salesDrawerFiltersActions.setDrawerFilter('lastBuyPeriod', {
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
                            drawerFilters?.lastBuyPeriod?.from
                              ? utcToLocalDate(drawerFilters.lastBuyPeriod.from).toLocaleDateString(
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
                            drawerFilters?.lastBuyPeriod?.to
                              ? utcToLocalDate(drawerFilters.lastBuyPeriod.to).toLocaleDateString(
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
              <div className="flex w-full flex-col justify-between gap-3">
                <Label className="font-semibold text-xs">{t.lastDate}</Label>
                <LatestDateRangesPicker
                  onChange={(range: { from: string; to: string }) => {
                    if (range.from.trim() === '' || range.to.trim() === '') {
                      salesDrawerFiltersActions.setDrawerFilter('lastBuyPeriod', {
                        from: undefined,
                        to: undefined,
                      })
                    } else {
                      const fromDate = new Date(range.from)
                      const toDate = new Date(range.to)
                      salesDrawerFiltersActions.setDrawerFilter('lastBuyPeriod', {
                        from: fromDate,
                        to: toDate,
                      })
                    }
                  }}
                />
              </div>
            </div>
          </AccordionFilter>

          <AccordionFilter
            label={t.transactionPeriod}
            value="last-transaction-filter"
            selectedFilters={
              (salesFilters.transactionPeriod?.from || salesFilters.transactionPeriod?.to) &&
              getPeriodRange(
                salesFilters.transactionPeriod?.from
                  ? utcToLocalDate(salesFilters.transactionPeriod.from)
                  : undefined,
                salesFilters.transactionPeriod?.to
                  ? utcToLocalDate(salesFilters.transactionPeriod.to)
                  : undefined,
              )
            }
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'transactionPeriod')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'transactionPeriod')
            }}
          >
            <div className="flex w-full flex-col gap-4">
              <div className="flex w-full items-center gap-2">
                <DateRangePicker
                  maxDate={maxDateToPick}
                  value={{
                    startDate: drawerFilters?.transactionPeriod?.from
                      ? utcToLocalDate(drawerFilters.transactionPeriod.from)
                      : null,
                    endDate: drawerFilters?.transactionPeriod?.to
                      ? utcToLocalDate(drawerFilters.transactionPeriod.to)
                      : null,
                  }}
                  onDateChange={({ startDate, endDate }) => {
                    salesDrawerFiltersActions.setDrawerFilter('transactionPeriod', {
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
                            drawerFilters?.transactionPeriod?.from
                              ? utcToLocalDate(
                                  drawerFilters.transactionPeriod.from,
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
                            drawerFilters?.transactionPeriod?.to
                              ? utcToLocalDate(
                                  drawerFilters.transactionPeriod.to,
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
              <div className="flex w-full flex-col justify-between gap-3">
                <Label className="font-semibold text-xs">{t.lastDate}</Label>
                <LatestDateRangesPicker
                  onChange={(range: { from: string; to: string }) => {
                    if (range.from.trim() === '' || range.to.trim() === '') {
                      salesDrawerFiltersActions.setDrawerFilter('transactionPeriod', {
                        from: undefined,
                        to: undefined,
                      })
                    } else {
                      const fromDate = new Date(range.from)
                      const toDate = new Date(range.to)
                      salesDrawerFiltersActions.setDrawerFilter('transactionPeriod', {
                        from: fromDate,
                        to: toDate,
                      })
                    }
                  }}
                />
              </div>
            </div>
          </AccordionFilter>

          <AccordionFilter
            label={t.transactionPaidPeriod}
            value="last-transaction-filter"
            selectedFilters={
              (salesFilters.transactionPaidPeriod?.from ||
                salesFilters.transactionPaidPeriod?.to) &&
              getPeriodRange(
                salesFilters.transactionPaidPeriod?.from
                  ? utcToLocalDate(salesFilters.transactionPaidPeriod.from)
                  : undefined,
                salesFilters.transactionPaidPeriod?.to
                  ? utcToLocalDate(salesFilters.transactionPaidPeriod.to)
                  : undefined,
              )
            }
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'transactionPaidPeriod')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'transactionPaidPeriod')
            }}
          >
            <div className="flex w-full flex-col gap-4">
              <div className="flex w-full items-center gap-2">
                <DateRangePicker
                  maxDate={maxDateToPick}
                  value={{
                    startDate: drawerFilters?.transactionPaidPeriod?.from
                      ? utcToLocalDate(drawerFilters.transactionPaidPeriod.from)
                      : null,
                    endDate: drawerFilters?.transactionPaidPeriod?.to
                      ? utcToLocalDate(drawerFilters.transactionPaidPeriod.to)
                      : null,
                  }}
                  onDateChange={({ startDate, endDate }) => {
                    salesDrawerFiltersActions.setDrawerFilter('transactionPaidPeriod', {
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
                            drawerFilters?.transactionPaidPeriod?.from
                              ? utcToLocalDate(
                                  drawerFilters.transactionPaidPeriod.from,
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
                            drawerFilters?.transactionPaidPeriod?.to
                              ? utcToLocalDate(
                                  drawerFilters.transactionPaidPeriod.to,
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
              <div className="flex w-full flex-col justify-between gap-3">
                <Label className="font-semibold text-xs">{t.lastDate}</Label>
                <LatestDateRangesPicker
                  onChange={(range: { from: string; to: string }) => {
                    if (range.from.trim() === '' || range.to.trim() === '') {
                      salesDrawerFiltersActions.setDrawerFilter('transactionPaidPeriod', {
                        from: undefined,
                        to: undefined,
                      })
                    } else {
                      const fromDate = new Date(range.from)
                      const toDate = new Date(range.to)
                      salesDrawerFiltersActions.setDrawerFilter('transactionPaidPeriod', {
                        from: fromDate,
                        to: toDate,
                      })
                    }
                  }}
                />
              </div>
            </div>
          </AccordionFilter>

          <AccordionFilter
            label={t.contactName}
            value="contact-name-filter"
            selectedFilters={salesFilters.contactName}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'contactName')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'contactName')
            }}
          >
            <Input.Field
              id="contactName"
              version="simple"
              value={drawerFilters?.contactName}
              onChange={(e) =>
                startTransition(() => {
                  salesDrawerFiltersActions.setDrawerFilter('contactName', e.target.value)
                })
              }
              placeholder={t.contactNamePlaceholder}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.contactEmail}
            value="contact-email-filter"
            selectedFilters={salesFilters?.contactEmail}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'contactEmail')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'contactEmail')
            }}
          >
            <Input.Field
              id="contactEmail"
              version="simple"
              value={drawerFilters?.contactEmail}
              onChange={(e) =>
                startTransition(() => {
                  salesDrawerFiltersActions.setDrawerFilter('contactEmail', e.target.value)
                })
              }
              placeholder={t.contactEmailPlaceholder}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.contactDocument}
            value="contact-document-filter"
            selectedFilters={salesFilters?.contactDocument}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'contactDocument')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'contactDocument')
            }}
          >
            <Input.Field
              id="contactDocument"
              version="simple"
              value={drawerFilters?.contactDocument}
              onChange={(e) =>
                salesDrawerFiltersActions.setDrawerFilter('contactDocument', e.target.value)
              }
              placeholder={t.contactDocumentPlaceholder}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.contactTags}
            value="contact-tags"
            selectedFilters={getSelectedFiltersQuantity(salesFilters?.contactTags?.length)}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'contactTags')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'contactTags')
            }}
          >
            <SelectWithSearch
              items={
                tagsData?.map((tag) => ({
                  id: tag.id,
                  name: tag.name,
                })) ?? []
              }
              selectedItems={
                drawerFilters?.contactTags?.map((tagId) => ({
                  id: tagId,
                  name: tagsData?.find((tag) => tag.id === tagId)?.name || '',
                })) ?? []
              }
              onSelectionChange={(selectedItems) => {
                salesDrawerFiltersActions.setDrawerFilter(
                  'contactTags',
                  selectedItems.map((item) => item.id) as CurrencyType[],
                )
              }}
              placeholder={t.contactTagsPlaceholder}
              noItemsLabel={t.noItemsContactTags}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.utms}
            value="utms-filter"
            selectedFilters={getSelectedFiltersQuantity(
              utmFields.reduce((acc, { key }) => acc + (drawerFilters?.[key]?.length ?? 0), 0),
            )}
            removeFilters={() => {
              utmFields.forEach(({ key }) => {
                salesDrawerFiltersActions.resetFilter('drawerFilters', key)
                salesDrawerFiltersActions.resetFilter('salesFilters', key)
              })
            }}
          >
            <div className="flex w-full flex-col gap-4">
              {utmFields.map(({ key, label }) => {
                const items =
                  utmsOptions?.[key]
                    ?.filter((utm) => utm.trim() !== '')
                    .map((utm) => ({ id: utm, name: utm })) ?? []

                const selectedItems =
                  drawerFilters?.[key]
                    ?.filter((utm) => utm.trim() !== '')
                    .map((utmId) => ({
                      id: utmId,
                      name: utmsOptions?.[key]?.find((utm) => utm === utmId) || '',
                    })) ?? []

                return (
                  <div key={key} className="flex flex-col gap-1.5">
                    <Label className="font-inter font-semibold text-[#565C61] text-xs">
                      {label}
                    </Label>
                    <SelectWithSearch
                      items={items}
                      selectedItems={selectedItems}
                      onSelectionChange={(selected) =>
                        salesDrawerFiltersActions.setDrawerFilter(
                          key,
                          selected.map((item) => item.id),
                        )
                      }
                      placeholder={t.placeholderUTMs}
                      noItemsLabel={t.noItemsUTMs}
                    />
                  </div>
                )
              })}
            </div>
          </AccordionFilter>

          <AccordionFilter
            label={t.transactionStatus}
            value="transaction-status"
            selectedFilters={getSelectedFiltersQuantity(salesFilters.transactionStatus?.length)}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'transactionStatus')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'transactionStatus')
            }}
          >
            <SwitchGroup
              items={transactionStatusOptions}
              selectedItems={[...(drawerFilters?.transactionStatus ?? [])]}
              onSelectItem={(selectedItems) =>
                salesDrawerFiltersActions.setDrawerFilter(
                  'transactionStatus',
                  selectedItems as TransactionStatus[],
                )
              }
              onSelectAll={() =>
                salesDrawerFiltersActions.setDrawerFilter(
                  'transactionStatus',
                  transactionStatusOptions.map((option) => option.value),
                )
              }
              onDeselectAll={() =>
                salesDrawerFiltersActions.resetFilter('drawerFilters', 'transactionStatus')
              }
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.projectIds}
            value="projets-filter"
            selectedFilters={getSelectedFiltersQuantity(salesFilters?.projectIds?.length)}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'projectIds')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'projectIds')
            }}
          >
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
                salesDrawerFiltersActions.setDrawerFilter(
                  'projectIds',
                  selectedItems.map((item) => item.id),
                )
              }}
              placeholder={t.projectIdsPlaceholder}
              noItemsLabel={t.noItemsProjects}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.productIds}
            value="products-filter"
            selectedFilters={getSelectedFiltersQuantity(salesFilters?.productIds?.length)}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'productIds')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'productIds')
            }}
          >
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
              }}
              placeholder={t.productPlaceholder}
              noItemsLabel={t.noItemsProducts}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.offerIds}
            value="offers-filter"
            selectedFilters={getSelectedFiltersQuantity(salesFilters?.offerIds?.length)}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'offerIds')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'offerIds')
            }}
          >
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
              }}
              placeholder={t.offerIdsPlaceholder}
              noItemsLabel={t.noItemsOffers}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.transactionRecurrence}
            value="transaction-recurrence"
            selectedFilters={
              salesFilters?.transactionRecurrence
                ? tTransactionRecurrence[salesFilters?.transactionRecurrence]
                : undefined
            }
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'transactionRecurrence')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'transactionRecurrence')
            }}
          >
            <div className="flex w-full items-center justify-start gap-6">
              <div className="flex w-full flex-col gap-4">
                {transactionRecurrenceOptions.map(({ label, value }) => (
                  <div key={value} className="flex items-center gap-4">
                    <Switch
                      id={`${value}-label`}
                      enabled={drawerFilters.transactionRecurrence === value}
                      onChange={(enabled) => {
                        salesDrawerFiltersActions.setDrawerFilter(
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
          </AccordionFilter>

          <AccordionFilter
            label={t.currency}
            value="currency-filter"
            selectedFilters={salesFilters?.currency?.join(', ')}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'currency')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'currency')
            }}
          >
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
              }}
              placeholder={t.placeholderSelect}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.valueOfLastPurchase}
            value="value-purchase-filter"
            selectedFilters={getValueRange(
              salesFilters?.valueOfLastPurchase?.max,
              salesFilters?.valueOfLastPurchase?.min,
            )}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'valueOfLastPurchase')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'valueOfLastPurchase')
            }}
          >
            <div className="flex flex-col gap-2">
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
                    value={drawerFilters?.valueOfLastPurchase?.min ?? ''}
                    onChange={(e) =>
                      salesDrawerFiltersActions.setDrawerFilter('valueOfLastPurchase', {
                        ...drawerFilters?.valueOfLastPurchase,
                        min: +e.target.value,
                      })
                    }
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
                    onChange={(e) =>
                      salesDrawerFiltersActions.setDrawerFilter('valueOfLastPurchase', {
                        ...drawerFilters?.valueOfLastPurchase,
                        max: +e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </AccordionFilter>

          <AccordionFilter
            label={t.transactionShortenId}
            value="transaction-id-filter"
            selectedFilters={salesFilters?.transactionShortenId}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'transactionShortenId')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'transactionShortenId')
            }}
          >
            <Input.Field
              id="transactionShortenId"
              version="simple"
              value={drawerFilters?.transactionShortenId}
              onChange={(e) =>
                salesDrawerFiltersActions.setDrawerFilter('transactionShortenId', e.target.value)
              }
              placeholder={t.transactionIdPlaceholder}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.transactionType}
            value="transaction-type"
            selectedFilters={getSelectedFiltersQuantity(salesFilters.transactionType?.length)}
            removeFilters={() => {
              salesDrawerFiltersActions.resetFilter('drawerFilters', 'transactionType')
              salesDrawerFiltersActions.resetFilter('salesFilters', 'transactionType')
            }}
          >
            <SwitchGroup
              items={transactionTypeOptions}
              selectedItems={[...(drawerFilters?.transactionType ?? [])]}
              onSelectItem={(selectedItems) =>
                salesDrawerFiltersActions.setDrawerFilter(
                  'transactionType',
                  selectedItems as TransactionType[],
                )
              }
              onSelectAll={() =>
                salesDrawerFiltersActions.setDrawerFilter(
                  'transactionType',
                  transactionTypeOptions.map((option) => option.value),
                )
              }
              onDeselectAll={() =>
                salesDrawerFiltersActions.resetFilter('drawerFilters', 'transactionType')
              }
            />
          </AccordionFilter>
        </div>

        <div className="mt-auto flex items-center gap-4 pb-16">
          <Button
            variant="ghost"
            className="min-h-10 min-w-[88px] max-w-[88px]"
            onClick={cleanFilters}
          >
            {t.clearFilters}
          </Button>
          <Button
            onClick={() => onSubmit()}
            type="button"
            variant="solid"
            className="min-h-10 max-w-full"
          >
            {t.applyFilters}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
})
;('')
