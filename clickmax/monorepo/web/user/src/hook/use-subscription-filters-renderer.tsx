import { Input, Label } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import 'react-datepicker/dist/react-datepicker.css'
import { useTransition } from 'react'
import { DateRangePicker } from '@/components/atoms/date-range-picker'
import Switch from '@/components/atoms/switch'
import i18n from '@/shared/lib/i18n'
import SelectWithSearch from '@/shared/ui/select-with-search'
import SwitchGroup from '@/shared/ui/switch-group'
import {
  type BaseFilters,
  type Currency,
  type DateFilterKey,
  type FilterContext,
  type LeadStatus,
  type SubscriptionFilterKey,
  type SubscriptionPlan,
  type SubscriptionStatus,
  subscriptionFiltersActions,
  subscriptionFiltersStore,
  type TransactionStatus,
  type TransactionType,
} from '@/store/ducks/subscription-filters'
import { endOfDayUTC, startOfDayUTC, utcToLocalDate } from '@/utils/format-input-date'
import { useSubscriptionFilterOptions } from './use-subscription-filter-options'

interface FilterRendererProps {
  filterName: SubscriptionFilterKey
  filterContext: FilterContext
  showLabel?: boolean
}

export function useSubscriptionFilterRenderer({
  filterName,
  filterContext,
  showLabel = true,
}: FilterRendererProps) {
  const { t: translations } = useTranslation()
  const locale = i18n.language
  const t = translations('Sales.Subscriptions.Filters', {
    returnObjects: true,
  })

  const [_, startTransition] = useTransition()

  const { filters, drawerFilters } = useSnapshot(subscriptionFiltersStore)

  const {
    tagOptions,
    utmSourceOptions,
    utmMediumOptions,
    utmCampaignOptions,
    utmTermOptions,
    utmContentOptions,
    leadStatusOptions,
    transactionStatusOptions,
    subscriptionStatusOptions,
    projectOptions,
    productOptions,
    offerOptions,
    recurrenceOptions,
    currencyOptions,
    transactionTypeOptions,
    subscriptionPlanOptions,
  } = useSubscriptionFilterOptions(t)

  const utmMap = {
    utmSource: utmSourceOptions,
    utmMedium: utmMediumOptions,
    utmCampaign: utmCampaignOptions,
    utmTerm: utmTermOptions,
    utmContent: utmContentOptions,
  }

  const getContextData = () => {
    return filterContext === 'filters' ? filters : drawerFilters
  }

  const formatDateSafely = (date: Date | undefined): string => {
    return date ? utcToLocalDate(date).toLocaleDateString('pt-BR') : ''
  }

  const renderLabel = (labelText: string) => {
    if (!showLabel) return null
    return (
      <Label className="-tracking-[0.5px] font-bold font-plus-jakarta-sans text-sm leading-[120%]">
        {labelText}
      </Label>
    )
  }

  const updateFilters = <K extends SubscriptionFilterKey>(
    filterName: SubscriptionFilterKey,
    value: BaseFilters[K],
  ) => {
    if (filterContext === 'filters') {
      subscriptionFiltersActions.setFilter(filterName, value)
      subscriptionFiltersActions.setDrawerFilter(filterName, value)
    } else {
      subscriptionFiltersActions.setDrawerFilter(filterName, value)
    }
  }

  const resetFilters = (filterName: SubscriptionFilterKey) => {
    if (filterContext === 'filters') {
      subscriptionFiltersActions.resetFilter('filters', filterName)
      subscriptionFiltersActions.resetFilter('drawerFilters', filterName)
    } else {
      subscriptionFiltersActions.resetFilter('drawerFilters', filterName)
    }
  }

  const setDateFilter = (filterName: DateFilterKey, fromDate?: Date, toDate?: Date) => {
    const newDate = { from: fromDate, to: toDate }
    updateFilters(filterName, newDate)
  }

  const formatCurrency = (value?: number): string => {
    const currencyFormatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
    return currencyFormatter.format(value ?? 0)
  }

  const maxDateToPick = new Date()

  switch (filterName) {
    case 'lastBuyPeriod':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <div className="flex w-full items-center gap-2">
            <DateRangePicker
              maxDate={maxDateToPick}
              value={{
                startDate: getContextData()?.lastBuyPeriod?.from ?? null,
                endDate: getContextData()?.lastBuyPeriod?.to ?? null,
              }}
              onDateChange={({ startDate, endDate }) =>
                setDateFilter(
                  'lastBuyPeriod',
                  startDate ? startOfDayUTC(startDate) : undefined,
                  endDate ? endOfDayUTC(endDate) : undefined,
                )
              }
            >
              <div className="flex w-full items-center gap-4">
                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.from}</Label>
                  <div className="relative flex">
                    <Input.Field
                      version="simple"
                      value={formatDateSafely(getContextData()?.lastBuyPeriod?.from)}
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
                      value={formatDateSafely(getContextData()?.lastBuyPeriod?.to)}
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

    case 'membershipPeriod':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <div className="flex w-full items-center gap-2">
            <DateRangePicker
              maxDate={maxDateToPick}
              value={{
                startDate: getContextData()?.membershipPeriod?.from ?? null,
                endDate: getContextData()?.membershipPeriod?.to ?? null,
              }}
              onDateChange={({ startDate, endDate }) =>
                setDateFilter(
                  'membershipPeriod',
                  startDate ? startOfDayUTC(startDate) : undefined,
                  endDate ? endOfDayUTC(endDate) : undefined,
                )
              }
            >
              <div className="flex w-full items-center gap-4">
                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.from}</Label>
                  <div className="relative flex">
                    <Input.Field
                      version="simple"
                      value={formatDateSafely(getContextData()?.membershipPeriod?.from)}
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
                      value={formatDateSafely(getContextData()?.membershipPeriod?.to)}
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

    case 'transactionCreatedPeriod':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <div className="flex w-full items-center gap-2">
            <DateRangePicker
              maxDate={maxDateToPick}
              value={{
                startDate: getContextData()?.transactionCreatedPeriod?.from ?? null,
                endDate: getContextData()?.transactionCreatedPeriod?.to ?? null,
              }}
              onDateChange={({ startDate, endDate }) =>
                setDateFilter(
                  'transactionCreatedPeriod',
                  startDate ? startOfDayUTC(startDate) : undefined,
                  endDate ? endOfDayUTC(endDate) : undefined,
                )
              }
            >
              <div className="flex w-full items-center gap-4">
                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.from}</Label>
                  <div className="relative flex">
                    <Input.Field
                      version="simple"
                      value={formatDateSafely(getContextData()?.transactionCreatedPeriod?.from)}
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
                      value={formatDateSafely(getContextData()?.transactionCreatedPeriod?.to)}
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

    case 'subscriptionCreatedPeriod':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <div className="flex w-full items-center gap-2">
            <DateRangePicker
              maxDate={maxDateToPick}
              value={{
                startDate: getContextData()?.subscriptionCreatedPeriod?.from ?? null,
                endDate: getContextData()?.subscriptionCreatedPeriod?.to ?? null,
              }}
              onDateChange={({ startDate, endDate }) =>
                setDateFilter(
                  'subscriptionCreatedPeriod',
                  startDate ? startOfDayUTC(startDate) : undefined,
                  endDate ? endOfDayUTC(endDate) : undefined,
                )
              }
            >
              <div className="flex w-full items-center gap-4">
                <div className="flex w-full flex-col justify-between gap-3">
                  <Label className="font-semibold text-xs">{t.from}</Label>
                  <div className="relative flex">
                    <Input.Field
                      version="simple"
                      value={formatDateSafely(getContextData()?.subscriptionCreatedPeriod?.from)}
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
                      value={formatDateSafely(getContextData()?.subscriptionCreatedPeriod?.to)}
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
          {renderLabel(t[filterName])}
          <Input.Field
            id={filterName}
            version="simple"
            value={getContextData()?.[filterName] ?? ''}
            onChange={(e) => {
              startTransition(() => {
                updateFilters(filterName, e.target.value)
              })
            }}
            placeholder={`${t[filterName]}`}
          />
        </div>
      )

    case 'contactStatus':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <SwitchGroup
            items={leadStatusOptions}
            selectedItems={[...(getContextData()?.contactStatus ?? [])]}
            onSelectItem={(selectedItems) => {
              updateFilters('contactStatus', selectedItems as LeadStatus[])
            }}
            onSelectAll={() => {
              updateFilters(
                'contactStatus',
                leadStatusOptions.map((option) => option.value),
              )
            }}
            onDeselectAll={() => {
              resetFilters('contactStatus')
            }}
          />
        </div>
      )

    case 'contactTags':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <SelectWithSearch
            items={tagOptions}
            selectedItems={
              getContextData()?.contactTags?.map((tagId) => ({
                id: tagId,
                name: tagOptions?.find((tag) => tag.id === tagId)?.name || '',
              })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              updateFilters(
                'contactTags',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.contactTagsPlaceholder}
            noItemsLabel={t.noItemsContactTags}
          />
        </div>
      )

    case 'transactionStatus':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <SwitchGroup
            items={transactionStatusOptions}
            selectedItems={[...(getContextData()?.transactionStatus ?? [])]}
            onSelectItem={(selectedItems) =>
              updateFilters('transactionStatus', selectedItems as TransactionStatus[])
            }
            onSelectAll={() =>
              updateFilters(
                'transactionStatus',
                transactionStatusOptions.map((option) => option.value),
              )
            }
            onDeselectAll={() => resetFilters('transactionStatus')}
          />
        </div>
      )

    case 'subscriptionStatus':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <SwitchGroup
            items={subscriptionStatusOptions}
            selectedItems={[...(getContextData()?.subscriptionStatus ?? [])]}
            onSelectItem={(selectedItems) => {
              updateFilters('subscriptionStatus', selectedItems as SubscriptionStatus[])
            }}
            onSelectAll={() => {
              updateFilters(
                'subscriptionStatus',
                subscriptionStatusOptions.map((option) => option.value),
              )
            }}
            onDeselectAll={() => {
              resetFilters('subscriptionStatus')
            }}
          />
        </div>
      )

    case 'projectIds':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <SelectWithSearch
            items={
              projectOptions?.map((project) => ({
                id: project.value,
                name: project.label,
              })) ?? []
            }
            selectedItems={
              getContextData()?.projectIds?.map((projectId) => ({
                id: projectId,
                name: projectOptions.find((project) => project.value === projectId)?.label || '',
              })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              updateFilters(
                'projectIds',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.projectsPlaceholder}
            noItemsLabel={t.noItemsProjects}
          />
        </div>
      )

    case 'productIds':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <SelectWithSearch
            items={
              productOptions?.map((product) => ({
                id: product.value,
                name: product.label,
              })) ?? []
            }
            selectedItems={
              getContextData()?.productIds?.map((productId) => ({
                id: productId,
                name: productOptions.find((product) => product.value === productId)?.label || '',
              })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              updateFilters(
                'productIds',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.productsPlaceholder}
            noItemsLabel={t.noItemsProducts}
          />
        </div>
      )

    case 'offerIds':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <SelectWithSearch
            items={
              offerOptions?.map((offer) => ({
                id: offer.value,
                name: offer.label,
              })) ?? []
            }
            selectedItems={
              getContextData()?.offerIds?.map((offerId) => ({
                id: offerId,
                name: offerOptions.find((offer) => offer.value === offerId)?.label || '',
              })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              updateFilters(
                'offerIds',
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.offersPlaceholder}
            noItemsLabel={t.noItemsOffers}
          />
        </div>
      )

    case 'transactionRecurrence':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <div className="flex flex-col gap-6">
            {recurrenceOptions.map((option) => {
              return (
                <div key={option.value} className="flex w-full items-center gap-2">
                  <Switch
                    id={`${option.value}-switch`}
                    onChange={() => {
                      if (getContextData()?.transactionRecurrence === option.value) {
                        resetFilters('transactionRecurrence')
                      } else {
                        updateFilters('transactionRecurrence', option.value)
                      }
                    }}
                    enabled={getContextData()?.transactionRecurrence === option.value}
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
        </div>
      )

    case 'currency':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <SelectWithSearch
            items={
              currencyOptions?.map((currency) => ({
                id: currency.value,
                name: currency.label,
              })) ?? []
            }
            selectedItems={
              getContextData()?.currency?.map((currency) => ({
                id: currency,
                name: currencyOptions.find((option) => option.value === currency)?.label || '',
              })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              updateFilters('currency', selectedItems.map((item) => item.id) as Currency[])
            }}
            placeholder={t.currencyPlaceholder}
            noItemsLabel={t.noCurrencies}
          />
        </div>
      )

    case 'valueOfLastPurchase':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <div className="flex w-full gap-2">
            <div className="flex w-full flex-col gap-2">
              <Label
                htmlFor="purchaseValueFrom"
                className="font-semibold text-[#565C61] text-sm leading-[150%]"
              >
                {t.from}
              </Label>
              {/** biome-ignore lint/correctness/useUniqueElementIds: id */}
              <Input.Field
                id="purchaseValueFrom"
                placeholder={formatCurrency(0)}
                version="simple"
                type="number"
                min={0}
                value={getContextData()?.valueOfLastPurchase?.min}
                onChange={(e) => {
                  updateFilters('valueOfLastPurchase', {
                    ...getContextData()?.valueOfLastPurchase,
                    min: +e.target.value,
                  })
                }}
              />
            </div>
            <div className="flex w-full flex-col gap-2">
              <Label
                htmlFor="purchaseValueTo"
                className="font-semibold text-[#565C61] text-sm leading-[150%]"
              >
                {t.to}
              </Label>
              {/** biome-ignore lint/correctness/useUniqueElementIds: id */}
              <Input.Field
                id="purchaseValueTo"
                placeholder={formatCurrency(0)}
                version="simple"
                type="number"
                min={0}
                value={getContextData()?.valueOfLastPurchase?.max}
                onChange={(e) => {
                  updateFilters('valueOfLastPurchase', {
                    ...getContextData()?.valueOfLastPurchase,
                    max: +e.target.value,
                  })
                }}
              />
            </div>
          </div>
        </div>
      )

    case 'transactionType':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <SwitchGroup
            items={transactionTypeOptions}
            selectedItems={[...(getContextData()?.transactionType ?? [])]}
            onSelectItem={(selectedItems) => {
              updateFilters('transactionType', selectedItems as TransactionType[])
            }}
            onSelectAll={() => {
              updateFilters(
                'transactionType',
                transactionTypeOptions.map((option) => option.value),
              )
            }}
            onDeselectAll={() => {
              resetFilters('transactionType')
            }}
          />
        </div>
      )

    case 'subscriptionPlan':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <SwitchGroup
            items={subscriptionPlanOptions}
            selectedItems={[...(getContextData()?.subscriptionPlan ?? [])]}
            onSelectItem={(selectedItems) => {
              updateFilters('subscriptionPlan', selectedItems as SubscriptionPlan[])
            }}
            onSelectAll={() => {
              updateFilters(
                'subscriptionPlan',
                subscriptionPlanOptions.map((option) => option.value),
              )
            }}
            onDeselectAll={() => {
              resetFilters('subscriptionPlan')
            }}
          />
        </div>
      )

    case 'utmSource':
    case 'utmMedium':
    case 'utmCampaign':
    case 'utmTerm':
    case 'utmContent':
      return (
        <div className="flex w-full flex-col items-start gap-4">
          {renderLabel(t[filterName])}
          <SelectWithSearch
            items={utmMap[filterName]}
            selectedItems={
              getContextData()?.[filterName]?.map((utm) => ({
                id: utm,
                name: utmMap[filterName]?.find((utmOption) => utmOption.id === utm)?.name || '',
              })) ?? []
            }
            onSelectionChange={(selectedItems) => {
              updateFilters(
                filterName,
                selectedItems.map((item) => item.id),
              )
            }}
            placeholder={t.utmsPlaceholder}
            noItemsLabel={t.noItemsUtms}
          />
        </div>
      )

    default:
      return null
  }
}
