import { Input, Label } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import 'react-datepicker/dist/react-datepicker.css'
import { DateRangePicker } from '@/components/atoms/date-range-picker'
import Icons from '@/components/atoms/icons'
import { LatestDateRangesPicker } from '@/shared/ui/latest-date-range'
import { leadsFiltersV2Actions, leadsFiltersV2Store } from '@/store/ducks/leads-filters-v2'

export function useLeadsFiltersRenderer(filterName: string) {
  const {
    t: translations,
    i18n: { language: locale },
  } = useTranslation()
  const t = translations('Leads.Body.Filters', {
    returnObjects: true,
  })

  const filterNameCapitalized = (filterName.charAt(0).toUpperCase() +
    filterName.slice(1)) as keyof typeof t.Filter

  const { filters, paymentsFilter } = useSnapshot(leadsFiltersV2Store)

  const currencyFormatter = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })

  switch (filterName) {
    case 'lastPurchaseDate':
    case 'captureDate':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t.Filter[filterNameCapitalized].label}
          </Label>

          <div className="flex w-full flex-col items-center gap-4">
            <DateRangePicker
              onDateChange={(e) => {
                leadsFiltersV2Actions.setPaymentsFilter(filterName, {
                  from: e.startDate ?? undefined,
                  to: e.endDate ?? undefined,
                })
              }}
              value={{
                startDate: paymentsFilter[filterName].from ?? null,
                endDate: paymentsFilter[filterName].to ?? null,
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
                      value={paymentsFilter?.[filterName]?.from?.toLocaleDateString('pt-BR') ?? ''}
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
                      value={paymentsFilter?.[filterName]?.to?.toLocaleDateString('pt-BR') ?? ''}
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
                period={paymentsFilter[filterName].period}
                onChange={(range) => {
                  leadsFiltersV2Actions.setPaymentsFilter(filterName, {
                    from: range.from ? new Date(range.from) : undefined,
                    to: range.to ? new Date(range.to) : undefined,
                    period: range.period,
                  })
                }}
              />
            </div>
          </div>
        </div>
      )

    case 'name':
    case 'email':
    case 'document':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t.Filter[filterNameCapitalized].label}
          </Label>

          <Input.Field
            id={filterName}
            version="simple"
            value={filters[filterName] ?? ''}
            onChange={(e) => {
              leadsFiltersV2Actions.setFilters(filterName, e.target.value)
            }}
            placeholder={t.Filter[filterNameCapitalized].placeholder}
          />
        </div>
      )

    case 'purchaseValue':
    case 'ticketAverage':
    case 'lifeTimeValue':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
            {t.Filter[filterNameCapitalized].label}
          </Label>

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
                value={paymentsFilter[filterName].from}
                onChange={(e) =>
                  leadsFiltersV2Actions.setPaymentsFilter('ticketAverage', {
                    from: +e.target.value,
                    to: paymentsFilter[filterName].to,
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
                value={paymentsFilter[filterName].to}
                onChange={(e) =>
                  leadsFiltersV2Actions.setPaymentsFilter(filterName, {
                    from: paymentsFilter[filterName].from,
                    to: +e.target.value,
                  })
                }
              />
            </div>
          </div>
        </div>
      )

    default:
      return null
  }
}
