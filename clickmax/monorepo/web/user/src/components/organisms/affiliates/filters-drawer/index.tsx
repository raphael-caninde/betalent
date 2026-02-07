import { Button, Input } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import * as AccordionPrimitive from '@radix-ui/react-accordion'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import InputCurrency from '@/components/atoms/Input-currency'
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/molecules/accordion-filter'
import { useSheet } from '@/hook/use-sheet'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import {
  myAffiliateFiltersActions,
  myAffiliateFiltersStore,
} from '@/store/ducks/my-affiliate-filters'

export const AffiliatesFiltersDrawer = NiceModal.create(() => {
  const { t: translations } = useTranslation()
  const t = translations('MyAffiliates', {
    returnObjects: true,
  })

  const { visible, close } = useSheet()

  const { filters } = useSnapshot(myAffiliateFiltersStore)

  function cleanDrawerFilters() {
    myAffiliateFiltersActions.reset()
    close()
  }

  const appliedDrawerFilters = () => {
    myAffiliateFiltersActions.applyFilters()
    close()
  }

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent
        side="right"
        className="flex h-full w-full flex-col items-start gap-16 bg-white px-6 py-8 shadow-[0px_0px_32px_0px_rgba(0,0,0,0.16)] sm:max-w-[470px]"
      >
        <SheetHeader>
          <SheetTitle>
            <div className="flex w-full items-center gap-4">
              <h1 className="-tracking-[0.44px] font-semibold text-[22px] text-black-base leading-[120%]">
                {t.Body.Filter.title}
              </h1>
            </div>
          </SheetTitle>
        </SheetHeader>

        <div className="hidden-scroll flex h-full w-full flex-col items-start gap-8">
          <Input.Field
            value={filters.body.client}
            onChange={(e) => myAffiliateFiltersActions.setFilter('client', e.target.value)}
          />

          <AccordionPrimitive.Root
            type="single"
            collapsible
            className="w-full border-[#D9D9D9] border-b"
          >
            <AccordionItem value="item-2">
              <AccordionTrigger>
                <h2 className="-tracking-[0.08px] font-semibold text-base text-black-base leading-[140%]">
                  {t.Body.Filter.Sections.date}
                </h2>
              </AccordionTrigger>

              <AccordionContent>
                <div className="flex w-full items-center justify-between gap-4 bg-white pb-5">
                  <div className="flex w-full flex-col gap-3">
                    <p>{t.Body.Filter.initialDate}</p>
                    <Input.Pattern
                      name="birthDateInitial"
                      type="text"
                      placeholder="dd/mm/aaaa"
                      format="##/##/####"
                      size="medium"
                      value={filters.body.affiliationDate.initial}
                      onChange={(event) =>
                        myAffiliateFiltersActions.setAffiliationDate('initial', event.target.value)
                      }
                    />
                  </div>
                  <div className="flex w-full flex-col gap-3">
                    <p>{t.Body.Filter.finalDate}</p>
                    <Input.Pattern
                      name="birthDateFinal"
                      type="text"
                      placeholder="dd/mm/aaaa"
                      format="##/##/####"
                      size="medium"
                      value={filters.body.affiliationDate.final}
                      onChange={(event) =>
                        myAffiliateFiltersActions.setAffiliationDate('final', event.target.value)
                      }
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </AccordionPrimitive.Root>

          <AccordionPrimitive.Root
            type="single"
            collapsible
            className="w-full border-[#D9D9D9] border-b"
          >
            <AccordionItem value="item-3">
              <AccordionTrigger>
                <h2 className="-tracking-[0.08px] font-semibold text-base text-black-base leading-[140%]">
                  {t.Body.Filter.Sections.sales}
                </h2>
              </AccordionTrigger>

              <AccordionContent>
                <div className="flex w-full items-center justify-between gap-4 bg-white pb-5">
                  <div className="flex w-full flex-col gap-3">
                    <p>{t.Body.Filter.initialSale}</p>
                    <InputCurrency
                      defaultValue={filters.body.salesAmount.initial}
                      onValueChange={(e) =>
                        myAffiliateFiltersActions.setSalesAmount(
                          'initial',
                          Number.parseInt(e.value, 10),
                        )
                      }
                      className="max-w-[192px] text-end"
                    />
                  </div>
                  <div className="flex w-full flex-col gap-3">
                    <p>{t.Body.Filter.finalSale}</p>
                    <InputCurrency
                      defaultValue={filters.body.salesAmount.final}
                      onValueChange={(e) =>
                        myAffiliateFiltersActions.setSalesAmount(
                          'final',
                          Number.parseInt(e.value, 10),
                        )
                      }
                      className="max-w-[192px] text-end"
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>
          </AccordionPrimitive.Root>
        </div>

        <div className="flex w-full flex-col items-center gap-4 pt-9">
          <Button onClick={appliedDrawerFilters} className="min-w-[286px]">
            <span className="text-center font-semibold text-sm leading-[120%]">
              {t.Body.Filter.apply}
            </span>
          </Button>

          <Button
            onClick={cleanDrawerFilters}
            variant="outlined"
            className="text-primary-800 ring-0"
          >
            <span className="text-center font-semibold text-[13px] text-primary-800 leading-[120%]">
              {t.Body.Filter.clear}
            </span>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
})
