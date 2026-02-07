import { Button, Input, Label } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { useGetListAutocompletesMutation } from '@/services/crm/use-crm-mutation'
import { Sheet, SheetContent, SheetHeader, SheetPortal, SheetTitle } from '@/shared/ui/sheet'
import { leadsDrawerFiltersActions } from '@/store/ducks/leads-drawer-filters'
import 'react-datepicker/dist/react-datepicker.css'
import { DateRangePicker } from '@/components/atoms/date-range-picker'
import { AccordionFilter } from '@/shared/ui/accordion-filter'
import { LatestDateRangesPicker } from '@/shared/ui/latest-date-range'
import { leadsFiltersV2Actions, leadsFiltersV2Store } from '@/store/ducks/leads-filters-v2'

export const LeadsFiltersDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const {
    t: translations,
    i18n: { language: locale },
  } = useTranslation()
  const t = translations('Leads.Body.Filters', { returnObjects: true })

  const { mutateAsync: getListAutocompletes } = useGetListAutocompletesMutation()
  const { filters, paymentsFilter } = useSnapshot(leadsFiltersV2Store)

  const handleClose = () => close()

  useEffect(() => {
    getListAutocompletes({})
  }, [])

  const onSubmit = async () => {
    const safeFilters = {
      ...filters,
      ...paymentsFilter,
    }

    leadsDrawerFiltersActions.setAllFilters(safeFilters)
    leadsDrawerFiltersActions.applyFilter()
  }

  const getPeriodRange = (fromDate?: Date, toDate?: Date): string | undefined => {
    if (!fromDate && !toDate) return undefined

    const parts = []

    if (fromDate) parts.push(`${t.from} ${fromDate.toLocaleDateString('pt-BR')}`)
    if (toDate) parts.push(`${t.to} ${toDate.toLocaleDateString('pt-BR')}`)

    return parts.join(' ')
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

  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  return (
    <Sheet open={visible} onOpenChange={handleClose}>
      <SheetPortal>
        <SheetContent
          side="right"
          className="z-[2147483646] flex h-full w-full max-w-[90%] flex-col gap-6 px-6 py-10 sm:max-w-[404px]"
        >
          <SheetHeader className="flex flex-col gap-2">
            <button
              type="button"
              onClick={close}
              className="flex items-center gap-2 py-[3px] font-manrope font-normal text-[#989EA4] text-xs leading-none"
            >
              <Icons.Arrow className="size-4 stroke-[#989EA4]" /> {t.goBack}
            </button>

            <div className="flex items-center gap-3">
              <div className="inline-flex h-8 min-w-8 items-center justify-center overflow-hidden rounded-3xl bg-[#2D3135] shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
                <Icons.FiltersV3 className="size-4 text-white" />
              </div>
              <SheetTitle className="font-bold font-plus-jakarta-sans text-[#1F2123] text-xl leading-normal">
                {t.titleDrawer}
              </SheetTitle>
            </div>
          </SheetHeader>

          <div className="h-[1px] w-full bg-[#edefef]" />

          <div className="flex flex-1 flex-col gap-4 overflow-y-auto [scrollbar-width:none]">
            <AccordionFilter
              appearance="block"
              label={t.Filter.LastPurchaseDate.label}
              value="last-purchase-date-filter"
              selectedFilters={
                paymentsFilter.lastPurchaseDate.from &&
                paymentsFilter.lastPurchaseDate.to &&
                getPeriodRange(
                  paymentsFilter.lastPurchaseDate.from,
                  paymentsFilter.lastPurchaseDate.to,
                )
              }
              removeFilters={() => {
                leadsFiltersV2Actions.setPaymentsFilter('lastPurchaseDate', {
                  from: undefined,
                  to: undefined,
                  period: undefined,
                })
              }}
            >
              <div className="flex w-full flex-col items-center gap-4">
                <DateRangePicker
                  onDateChange={(e) => {
                    leadsFiltersV2Actions.setPaymentsFilter('lastPurchaseDate', {
                      from: e.startDate ?? undefined,
                      to: e.endDate ?? undefined,
                    })
                  }}
                  value={{
                    startDate: paymentsFilter.lastPurchaseDate.from ?? null,
                    endDate: paymentsFilter.lastPurchaseDate.to ?? null,
                  }}
                  minDate={new Date(2020, 0, 1)}
                  maxDate={new Date()}
                >
                  <div className="flex w-full items-center gap-4">
                    <div className="flex w-full flex-col justify-between gap-3">
                      <Label className="font-semibold text-xs">{t.from}</Label>

                      <div className="relative flex">
                        <Input.Field
                          version="simple"
                          value={
                            paymentsFilter?.lastPurchaseDate?.from?.toLocaleDateString('pt-BR') ??
                            ''
                          }
                          onChange={() => null}
                          placeholder={t.Filter.LastPurchaseDate.placeholder}
                        />

                        <Icons.CalenderV2 className="-translate-y-1/2 absolute top-1/2 right-2 size-4 text-[#989EA4]" />
                      </div>
                    </div>

                    <div className="flex w-full flex-col justify-between gap-3">
                      <Label className="font-semibold text-xs">{t.to}</Label>

                      <div className="relative flex">
                        <Input.Field
                          version="simple"
                          value={
                            paymentsFilter?.lastPurchaseDate?.to?.toLocaleDateString('pt-BR') ?? ''
                          }
                          onChange={() => null}
                          placeholder={t.Filter.LastPurchaseDate.placeholder}
                        />

                        <Icons.CalenderV2 className="-translate-y-1/2 absolute top-1/2 right-2 size-4 text-[#989EA4]" />
                      </div>
                    </div>
                  </div>
                </DateRangePicker>

                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.lastDate}</Label>
                  <LatestDateRangesPicker
                    period={paymentsFilter.lastPurchaseDate.period}
                    onChange={(range) => {
                      leadsFiltersV2Actions.setPaymentsFilter('lastPurchaseDate', {
                        from: range.from ? new Date(range.from) : undefined,
                        to: range.to ? new Date(range.to) : undefined,
                        period: range.period,
                      })
                    }}
                  />
                </div>
              </div>
            </AccordionFilter>

            <AccordionFilter
              label={t.Filter.CaptureDate.label}
              value="capture-date-filter"
              selectedFilters={
                paymentsFilter.captureDate.from &&
                paymentsFilter.captureDate.to &&
                getPeriodRange(paymentsFilter.captureDate.from, paymentsFilter.captureDate.to)
              }
              removeFilters={() => {
                leadsFiltersV2Actions.setPaymentsFilter('captureDate', {
                  from: undefined,
                  to: undefined,
                  period: undefined,
                })
              }}
            >
              <div className="flex w-full flex-col items-center gap-4">
                <DateRangePicker
                  onDateChange={(e) => {
                    leadsFiltersV2Actions.setPaymentsFilter('captureDate', {
                      from: e.startDate ?? undefined,
                      to: e.endDate ?? undefined,
                    })
                  }}
                  value={{
                    startDate: paymentsFilter.captureDate.from ?? null,
                    endDate: paymentsFilter.captureDate.to ?? null,
                  }}
                  minDate={new Date(2020, 0, 1)}
                  maxDate={new Date()}
                >
                  <div className="flex w-full items-center gap-4">
                    <div className="flex w-full flex-col justify-between gap-3">
                      <Label className="font-semibold text-xs">{t.from}</Label>

                      <div className="relative flex">
                        <Input.Field
                          version="simple"
                          value={
                            paymentsFilter?.captureDate?.from?.toLocaleDateString('pt-BR') ?? ''
                          }
                          onChange={() => null}
                          placeholder={t.Filter.CaptureDate.placeholder}
                        />

                        <Icons.CalenderV2 className="-translate-y-1/2 absolute top-1/2 right-2 size-4 text-[#989EA4]" />
                      </div>
                    </div>

                    <div className="flex w-full flex-col justify-between gap-3">
                      <Label className="font-semibold text-xs">{t.to}</Label>

                      <div className="relative flex">
                        <Input.Field
                          version="simple"
                          value={paymentsFilter?.captureDate?.to?.toLocaleDateString('pt-BR') ?? ''}
                          onChange={() => null}
                          placeholder={t.Filter.CaptureDate.placeholder}
                        />

                        <Icons.CalenderV2 className="-translate-y-1/2 absolute top-1/2 right-2 size-4 text-[#989EA4]" />
                      </div>
                    </div>
                  </div>
                </DateRangePicker>

                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.lastDate}</Label>
                  <LatestDateRangesPicker
                    period={paymentsFilter.captureDate.period}
                    onChange={(range) => {
                      leadsFiltersV2Actions.setPaymentsFilter('captureDate', {
                        from: range.from ? new Date(range.from) : undefined,
                        to: range.to ? new Date(range.to) : undefined,
                        period: range.period,
                      })
                    }}
                  />
                </div>
              </div>
            </AccordionFilter>

            <AccordionFilter
              label={t.Filter.Name.label}
              value="contact-name-filter"
              selectedFilters={filters?.name ?? ''}
              removeFilters={() => {
                leadsFiltersV2Actions.setFilters('name', undefined)
              }}
            >
              <Input.Field
                id="name"
                version="simple"
                value={filters?.name ?? ''}
                onChange={(e) => {
                  leadsFiltersV2Actions.setFilters('name', e.target.value)
                }}
                placeholder={t.Filter.Name.placeholder}
              />
            </AccordionFilter>

            <AccordionFilter
              label={t.Filter.Email.label}
              value="contact-email-filter"
              selectedFilters={filters?.email ?? ''}
              removeFilters={() => {
                leadsFiltersV2Actions.setFilters('email', undefined)
              }}
            >
              <Input.Field
                id="email"
                version="simple"
                value={filters?.email ?? ''}
                onChange={(e) => {
                  leadsFiltersV2Actions.setFilters('email', e.target.value)
                }}
                placeholder={t.Filter.Email.placeholder}
              />
            </AccordionFilter>

            <AccordionFilter
              label={t.Filter.Document.label}
              value="document-email-filter"
              selectedFilters={filters?.document ?? ''}
              removeFilters={() => {
                leadsFiltersV2Actions.setFilters('document', undefined)
              }}
            >
              <Input.Field
                id="document"
                version="simple"
                value={filters?.document ?? ''}
                onChange={(e) => {
                  leadsFiltersV2Actions.setFilters('document', e.target.value)
                }}
                placeholder={t.Filter.Document.placeholder}
              />
            </AccordionFilter>

            <AccordionFilter
              label={t.Filter.LifeTimeValue.label}
              value="life-time-value-filter"
              selectedFilters={getValueRange(
                paymentsFilter.lifeTimeValue.from,
                paymentsFilter.lifeTimeValue.to,
              )}
              removeFilters={() => {
                leadsFiltersV2Actions.setPaymentsFilter('lifeTimeValue', {
                  from: undefined,
                  to: undefined,
                })
              }}
            >
              <div className="flex w-full gap-2">
                <div className="flex w-full flex-col gap-2">
                  <Label
                    htmlFor="lifeTimeValueFrom"
                    className="font-semibold text-[#565C61] text-sm leading-[150%]"
                  >
                    {t.from}
                  </Label>
                  <Input.Field
                    id="purchaseValueFrom"
                    placeholder={currencyFormatter.format(0)}
                    version="simple"
                    type="number"
                    min={0}
                    value={paymentsFilter.lifeTimeValue.from}
                    onChange={(e) =>
                      leadsFiltersV2Actions.setPaymentsFilter('lifeTimeValue', {
                        from: +e.target.value,
                        to: paymentsFilter.lifeTimeValue.to,
                      })
                    }
                  />
                </div>
                <div className="flex w-full flex-col gap-2">
                  <Label
                    htmlFor="lifeTimeValueTo"
                    className="font-semibold text-[#565C61] text-sm leading-[150%]"
                  >
                    {t.to}
                  </Label>
                  <Input.Field
                    id="lifeTimeValueTo"
                    placeholder={currencyFormatter.format(0)}
                    version="simple"
                    type="number"
                    min={0}
                    value={paymentsFilter.lifeTimeValue.to}
                    onChange={(e) =>
                      leadsFiltersV2Actions.setPaymentsFilter('lifeTimeValue', {
                        from: paymentsFilter.lifeTimeValue.from,
                        to: +e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </AccordionFilter>

            <AccordionFilter
              label={t.Filter.TicketAverage.label}
              value="ticket-average-filter"
              selectedFilters={getValueRange(
                paymentsFilter.ticketAverage.from,
                paymentsFilter.ticketAverage.to,
              )}
              removeFilters={() => {
                leadsFiltersV2Actions.setPaymentsFilter('ticketAverage', {
                  from: undefined,
                  to: undefined,
                })
              }}
            >
              <div className="flex w-full gap-2">
                <div className="flex w-full flex-col gap-2">
                  <Label
                    htmlFor="ticketAverageFrom"
                    className="font-semibold text-[#565C61] text-sm leading-[150%]"
                  >
                    {t.from}
                  </Label>
                  <Input.Field
                    id="ticketAverageFrom"
                    placeholder={currencyFormatter.format(0)}
                    version="simple"
                    type="number"
                    min={0}
                    value={paymentsFilter.ticketAverage.from}
                    onChange={(e) =>
                      leadsFiltersV2Actions.setPaymentsFilter('ticketAverage', {
                        from: +e.target.value,
                        to: paymentsFilter.ticketAverage.to,
                      })
                    }
                  />
                </div>
                <div className="flex w-full flex-col gap-2">
                  <Label
                    htmlFor="ticketAverageTo"
                    className="font-semibold text-[#565C61] text-sm leading-[150%]"
                  >
                    {t.to}
                  </Label>
                  <Input.Field
                    id="ticketAverageTo"
                    placeholder={currencyFormatter.format(0)}
                    version="simple"
                    type="number"
                    min={0}
                    value={paymentsFilter.ticketAverage.to}
                    onChange={(e) =>
                      leadsFiltersV2Actions.setPaymentsFilter('ticketAverage', {
                        from: paymentsFilter.lifeTimeValue.from,
                        to: +e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </AccordionFilter>
          </div>

          <div className="flex w-full items-center gap-4">
            <Button
              variant="ghost"
              className="w-fit px-[21px]"
              onClick={() => leadsFiltersV2Actions.resetFilters()}
            >
              {t.clearFilters}
            </Button>
            <Button
              onClick={() => onSubmit()}
              type="button"
              variant="solid"
              className="max-w-full flex-1"
            >
              {t.applyFilters}
            </Button>
          </div>
        </SheetContent>
      </SheetPortal>
    </Sheet>
  )
})
