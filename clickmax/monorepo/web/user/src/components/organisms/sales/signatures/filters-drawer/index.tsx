import { Button, Label } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import { useSheet } from '@/hook/use-sheet'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import 'react-datepicker/dist/react-datepicker.css'
import { ArrowLeft, Sliders } from '@phosphor-icons/react'
import { AccordionFilter } from '@/shared/ui/accordion-filter'
import { LatestDateRangesPicker } from '@/shared/ui/latest-date-range'
import {
  type DateFilterKey,
  subscriptionFiltersActions,
  subscriptionFiltersStore,
} from '@/store/ducks/subscription-filters'
import { FilterRenderer } from '../filter-renderer'

export const SubscriptionsFiltersDrawer = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Sales.Subscriptions.Filters', {
    returnObjects: true,
  })

  const { filters } = useSnapshot(subscriptionFiltersStore)

  const handleClose = () => close()

  const onSubmit = async () => {
    subscriptionFiltersActions.applyDrawerFilters()
    handleClose()
  }

  const clearFilters = () => {
    subscriptionFiltersActions.resetAllFilters()
    handleClose()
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

  const getSelectedFiltersQuantity = (quantity?: number) => {
    if (!quantity) return ''
    return quantity > 1 ? `${quantity} ${t.selecteds}` : `${quantity} ${t.selected}`
  }

  const setDateFilter = (filterName: DateFilterKey, fromDate?: Date, toDate?: Date) => {
    subscriptionFiltersActions.setDrawerFilter(filterName, { from: fromDate, to: toDate })
  }

  return (
    <Sheet open={visible} onOpenChange={handleClose}>
      <SheetContent
        side="right"
        className="z-50 flex h-full w-full max-w-[90%] flex-col gap-6 px-6 sm:max-w-[404px]"
      >
        <SheetHeader className="flex flex-col border-[#DEE0E2] border-b pb-6">
          <button type="button" onClick={close} className="flex items-center gap-1">
            <ArrowLeft size={16} color="text-[#989EA4]" />
            <span className="font-inter font-normal text-[#989EA4] text-xs leading-[150%]">
              {t.goBack}
            </span>
          </button>
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-[#1C2024] p-2 shadow-inner">
              <Sliders size={16} color="#FCFCFD" weight="bold" className="-rotate-90" />
            </div>
            <SheetTitle className="font-bold">{t.titleDrawer}</SheetTitle>
          </div>
        </SheetHeader>

        <div className="flex flex-col gap-7">
          <AccordionFilter
            appearance="block"
            label={t.lastBuyPeriod}
            value="last-buy-period"
            selectedFilters={
              (filters.lastBuyPeriod?.from || filters.lastBuyPeriod?.to) &&
              getPeriodRange(filters.lastBuyPeriod?.from, filters.lastBuyPeriod?.to)
            }
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'lastBuyPeriod')
              subscriptionFiltersActions.resetFilter('filters', 'lastBuyPeriod')
            }}
          >
            <div className="flex w-full flex-col gap-4">
              <FilterRenderer
                filterName={'lastBuyPeriod'}
                filterContext="drawerFilters"
                showLabel={false}
              />

              <div className="flex w-full flex-col justify-between gap-3">
                <Label className="font-semibold text-xs">{t.lastDate}</Label>
                <LatestDateRangesPicker
                  onChange={(range: { from: string; to: string }) => {
                    if (range.from.trim() === '' || range.to.trim() === '') {
                      subscriptionFiltersActions.resetFilter('drawerFilters', 'lastBuyPeriod')
                    } else {
                      const fromDate = new Date(range.from)
                      const toDate = new Date(range.to)
                      setDateFilter('lastBuyPeriod', fromDate ?? undefined, toDate ?? undefined)
                    }
                  }}
                />
              </div>
            </div>
          </AccordionFilter>

          <AccordionFilter
            appearance="block"
            label={t.membershipPeriod}
            value="membership-period"
            selectedFilters={
              (filters.membershipPeriod?.from || filters.membershipPeriod?.to) &&
              getPeriodRange(filters.membershipPeriod?.from, filters.membershipPeriod?.to)
            }
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'membershipPeriod')
              subscriptionFiltersActions.resetFilter('filters', 'membershipPeriod')
            }}
          >
            <div className="flex w-full flex-col items-center gap-4">
              <FilterRenderer
                filterName={'membershipPeriod'}
                filterContext="drawerFilters"
                showLabel={false}
              />

              <div className="flex w-full flex-col justify-between gap-3">
                <Label className="font-semibold text-xs">{t.lastDate}</Label>
                <LatestDateRangesPicker
                  onChange={(range: { from: string; to: string }) => {
                    if (range.from.trim() === '' || range.to.trim() === '') {
                      subscriptionFiltersActions.resetFilter('drawerFilters', 'membershipPeriod')
                    } else {
                      const fromDate = new Date(range.from)
                      const toDate = new Date(range.to)
                      setDateFilter('membershipPeriod', fromDate ?? undefined, toDate ?? undefined)
                    }
                  }}
                />
              </div>
            </div>
          </AccordionFilter>

          <AccordionFilter
            label={t.transactionCreatedPeriod}
            value="transaction-period"
            selectedFilters={
              (filters.transactionCreatedPeriod?.from || filters.transactionCreatedPeriod?.to) &&
              getPeriodRange(
                filters.transactionCreatedPeriod?.from,
                filters.transactionCreatedPeriod?.to,
              )
            }
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'transactionCreatedPeriod')
              subscriptionFiltersActions.resetFilter('filters', 'transactionCreatedPeriod')
            }}
          >
            <div className="flex w-full flex-col items-center gap-4">
              <FilterRenderer
                filterName={'transactionCreatedPeriod'}
                filterContext="drawerFilters"
                showLabel={false}
              />

              <div className="flex w-full flex-col justify-between gap-3">
                <Label className="font-semibold text-xs">{t.lastDate}</Label>
                <LatestDateRangesPicker
                  onChange={(range: { from: string; to: string }) => {
                    if (range.from.trim() === '' || range.to.trim() === '') {
                      subscriptionFiltersActions.resetFilter(
                        'drawerFilters',
                        'transactionCreatedPeriod',
                      )
                    } else {
                      const fromDate = new Date(range.from)
                      const toDate = new Date(range.to)
                      setDateFilter(
                        'transactionCreatedPeriod',
                        fromDate ?? undefined,
                        toDate ?? undefined,
                      )
                    }
                  }}
                />
              </div>
            </div>
          </AccordionFilter>

          <AccordionFilter
            label={t.subscriptionCreatedPeriod}
            value="subscription-period"
            selectedFilters={
              (filters.subscriptionCreatedPeriod?.from || filters.subscriptionCreatedPeriod?.to) &&
              getPeriodRange(
                filters.subscriptionCreatedPeriod?.from,
                filters.subscriptionCreatedPeriod?.to,
              )
            }
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'subscriptionCreatedPeriod')
              subscriptionFiltersActions.resetFilter('filters', 'subscriptionCreatedPeriod')
            }}
          >
            <div className="flex w-full flex-col items-center gap-4">
              <FilterRenderer
                filterName={'subscriptionCreatedPeriod'}
                filterContext="drawerFilters"
                showLabel={false}
              />

              <div className="flex w-full flex-col justify-between gap-3">
                <Label className="font-semibold text-xs">{t.lastDate}</Label>
                <LatestDateRangesPicker
                  onChange={(range: { from: string; to: string }) => {
                    if (range.from.trim() === '' || range.to.trim() === '') {
                      subscriptionFiltersActions.resetFilter(
                        'drawerFilters',
                        'subscriptionCreatedPeriod',
                      )
                    } else {
                      const fromDate = new Date(range.from)
                      const toDate = new Date(range.to)
                      setDateFilter(
                        'subscriptionCreatedPeriod',
                        fromDate ?? undefined,
                        toDate ?? undefined,
                      )
                    }
                  }}
                />
              </div>
            </div>
          </AccordionFilter>

          <AccordionFilter
            label={t.contactName}
            value="contact-name"
            selectedFilters={filters.contactName}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'contactName')
              subscriptionFiltersActions.resetFilter('filters', 'contactName')
            }}
          >
            <FilterRenderer
              filterName={'contactName'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.contactEmail}
            value="contact-email"
            selectedFilters={filters.contactEmail}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'contactEmail')
              subscriptionFiltersActions.resetFilter('filters', 'contactEmail')
            }}
          >
            <FilterRenderer
              filterName={'contactEmail'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.contactDocument}
            value="contact-document"
            selectedFilters={filters.contactDocument}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'contactDocument')
              subscriptionFiltersActions.resetFilter('filters', 'contactDocument')
            }}
          >
            <FilterRenderer
              filterName={'contactDocument'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.contactStatus}
            value="contact-status"
            selectedFilters={getSelectedFiltersQuantity(filters?.contactStatus?.length)}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'contactStatus')
              subscriptionFiltersActions.resetFilter('filters', 'contactStatus')
            }}
          >
            <FilterRenderer
              filterName={'contactStatus'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.contactTags}
            value="contact-tags"
            selectedFilters={getSelectedFiltersQuantity(filters?.contactTags?.length)}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'contactTags')
              subscriptionFiltersActions.resetFilter('filters', 'contactTags')
            }}
          >
            <FilterRenderer
              filterName={'contactTags'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.utms}
            value="utms"
            selectedFilters={getSelectedFiltersQuantity(
              (filters?.utmSource?.length ?? 0) +
                (filters?.utmMedium?.length ?? 0) +
                (filters?.utmCampaign?.length ?? 0) +
                (filters?.utmTerm?.length ?? 0) +
                (filters?.utmContent?.length ?? 0),
            )}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'utmSource')
              subscriptionFiltersActions.resetFilter('filters', 'utmSource')
              subscriptionFiltersActions.resetFilter('drawerFilters', 'utmMedium')
              subscriptionFiltersActions.resetFilter('filters', 'utmMedium')
              subscriptionFiltersActions.resetFilter('drawerFilters', 'utmCampaign')
              subscriptionFiltersActions.resetFilter('filters', 'utmCampaign')
              subscriptionFiltersActions.resetFilter('drawerFilters', 'utmTerm')
              subscriptionFiltersActions.resetFilter('filters', 'utmTerm')
              subscriptionFiltersActions.resetFilter('drawerFilters', 'utmContent')
              subscriptionFiltersActions.resetFilter('filters', 'utmContent')
            }}
          >
            <div className="flex w-full flex-col items-center justify-center gap-4">
              <div className="flex w-full flex-col items-start justify-start gap-[6px]">
                <Label className="font-inter font-semibold text-[#565C61] text-xs leading-[150%]">
                  {t.utmSource}
                </Label>
                <FilterRenderer
                  filterName={'utmSource'}
                  filterContext="drawerFilters"
                  showLabel={false}
                />
              </div>

              <div className="flex w-full flex-col items-start justify-start gap-[6px]">
                <Label className="font-inter font-semibold text-[#565C61] text-xs leading-[150%]">
                  {t.utmMedium}
                </Label>
                <FilterRenderer
                  filterName={'utmMedium'}
                  filterContext="drawerFilters"
                  showLabel={false}
                />
              </div>

              <div className="flex w-full flex-col items-start justify-start gap-[6px]">
                <Label className="font-inter font-semibold text-[#565C61] text-xs leading-[150%]">
                  {t.utmCampaign}
                </Label>
                <FilterRenderer
                  filterName={'utmCampaign'}
                  filterContext="drawerFilters"
                  showLabel={false}
                />
              </div>

              <div className="flex w-full flex-col items-start justify-start gap-[6px]">
                <Label className="font-inter font-semibold text-[#565C61] text-xs leading-[150%]">
                  {t.utmTerm}
                </Label>
                <FilterRenderer
                  filterName={'utmTerm'}
                  filterContext="drawerFilters"
                  showLabel={false}
                />
              </div>

              <div className="flex w-full flex-col items-start justify-start gap-[6px]">
                <Label className="font-inter font-semibold text-[#565C61] text-xs leading-[150%]">
                  {t.utmContent}
                </Label>
                <FilterRenderer
                  filterName={'utmContent'}
                  filterContext="drawerFilters"
                  showLabel={false}
                />
              </div>
            </div>
          </AccordionFilter>

          <AccordionFilter
            label={t.transactionStatus}
            value="transaction-status"
            selectedFilters={getSelectedFiltersQuantity(filters?.transactionStatus?.length)}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'transactionStatus')
              subscriptionFiltersActions.resetFilter('filters', 'transactionStatus')
            }}
          >
            <FilterRenderer
              filterName={'transactionStatus'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.subscriptionStatus}
            value="subscription-status"
            selectedFilters={getSelectedFiltersQuantity(filters?.subscriptionStatus?.length)}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'subscriptionStatus')
              subscriptionFiltersActions.resetFilter('filters', 'subscriptionStatus')
            }}
          >
            <FilterRenderer
              filterName={'subscriptionStatus'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.projectIds}
            value="project-ids"
            selectedFilters={getSelectedFiltersQuantity(filters?.projectIds?.length)}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'projectIds')
              subscriptionFiltersActions.resetFilter('filters', 'projectIds')
            }}
          >
            <FilterRenderer
              filterName={'projectIds'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.productIds}
            value="product-ids"
            selectedFilters={getSelectedFiltersQuantity(filters?.productIds?.length)}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'productIds')
              subscriptionFiltersActions.resetFilter('filters', 'productIds')
            }}
          >
            <FilterRenderer
              filterName={'productIds'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.offerIds}
            value="offer-ids"
            selectedFilters={getSelectedFiltersQuantity(filters?.offerIds?.length)}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'offerIds')
              subscriptionFiltersActions.resetFilter('filters', 'offerIds')
            }}
          >
            <FilterRenderer
              filterName={'offerIds'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.transactionRecurrence}
            value="transaction-recurrence"
            selectedFilters={
              t[`${filters?.transactionRecurrence}TransactionRecurrence` as keyof typeof t] ??
              filters?.transactionRecurrence
            }
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'transactionRecurrence')
              subscriptionFiltersActions.resetFilter('filters', 'transactionRecurrence')
            }}
          >
            <FilterRenderer
              filterName={'transactionRecurrence'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.currency}
            value="currency"
            selectedFilters={getSelectedFiltersQuantity(filters?.currency?.length)}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'currency')
              subscriptionFiltersActions.resetFilter('filters', 'currency')
            }}
          >
            <FilterRenderer
              filterName={'currency'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.purchaseValue}
            value="purchase-value"
            selectedFilters={getValueRange(
              filters.valueOfLastPurchase?.min,
              filters.valueOfLastPurchase?.max,
            )}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'valueOfLastPurchase')
              subscriptionFiltersActions.resetFilter('filters', 'valueOfLastPurchase')
            }}
          >
            <FilterRenderer
              filterName={'valueOfLastPurchase'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.transactionShortenId}
            value="transaction-id"
            selectedFilters={filters.transactionShortenId}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'transactionShortenId')
              subscriptionFiltersActions.resetFilter('filters', 'transactionShortenId')
            }}
          >
            <FilterRenderer
              filterName={'transactionShortenId'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.transactionType}
            value="transaction-type"
            selectedFilters={getSelectedFiltersQuantity(filters?.transactionType?.length)}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'transactionType')
              subscriptionFiltersActions.resetFilter('filters', 'transactionType')
            }}
          >
            <FilterRenderer
              filterName={'transactionType'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>

          <AccordionFilter
            label={t.subscriptionPlan}
            value="subscription-plan-filter"
            selectedFilters={getSelectedFiltersQuantity(filters?.subscriptionPlan?.length)}
            removeFilters={() => {
              subscriptionFiltersActions.resetFilter('drawerFilters', 'subscriptionPlan')
              subscriptionFiltersActions.resetFilter('filters', 'subscriptionPlan')
            }}
          >
            <FilterRenderer
              filterName={'subscriptionPlan'}
              filterContext="drawerFilters"
              showLabel={false}
            />
          </AccordionFilter>
        </div>

        <div className="mt-auto flex items-center gap-4 pb-16">
          <Button
            variant="ghost"
            className="min-h-10 min-w-[88px] max-w-[88px]"
            onClick={clearFilters}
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
