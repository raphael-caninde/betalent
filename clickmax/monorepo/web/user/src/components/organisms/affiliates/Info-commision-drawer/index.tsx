import type { GetProjectAffiliations2xxProjectAffiliationsDataItem } from '@clickmax/affiliates-sdk'
import { Button, Label } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { openEditCommisionModal } from '@/store/modals/open-modals'
import { formatCurrency } from '@/utils/format-currency'

export const InfoCommissionDrawer = NiceModal.create(
  ({ affiliate }: { affiliate: GetProjectAffiliations2xxProjectAffiliationsDataItem }) => {
    const { t: translations } = useTranslation()
    const t = translations('MyAffiliates.Info', {
      returnObjects: true,
    })

    const { visible, close } = useSheet()

    const { orgSlug } = useRouterHook()

    const navigate = useNavigate()

    const redirectPage = (affiliateId?: string, projectId?: string) => {
      close()
      void navigate({
        to: `/${orgSlug}/products/my-affiliates/${affiliateId}?projectId=${projectId}`,
      })
    }

    return (
      <Sheet open={visible} onOpenChange={close} modal={false}>
        <SheetContent
          side="right"
          className="flex h-full flex-col items-center justify-between sm:max-w-[470px]"
        >
          <div className="flex w-full flex-col gap-10">
            <SheetHeader className="gap-2">
              <p className="font-semibold text-[9px] text-black-base">{t.title}</p>
              <SheetTitle>{affiliate?.affiliateName}</SheetTitle>
            </SheetHeader>

            <div className="flex w-full flex-col gap-6">
              <div className="flex w-full items-center gap-2">
                <Label>{t.email}</Label>
                <p className="font-medium text-gray-500 text-sm">{affiliate?.email}</p>
              </div>
            </div>

            <hr />

            <div className="flex w-full flex-col gap-8 rounded-lg bg-[#F8F9FA] px-4 py-10">
              <div>
                <p className="font-medium text-black-base text-sm">{t.project}</p>
                <p className="font-semibold text-black-base text-lg capitalize">
                  {affiliate?.projectName}
                </p>
              </div>

              <hr />

              <div className="flex gap-8">
                <div className="flex flex-col gap-2">
                  <p className="font-medium text-black-base text-sm">{t.totalSales}</p>
                  <p className="font-semibold text-black-base text-lg">
                    {affiliate?.numberOfSales}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <p className="font-medium text-black-base text-sm">{t.salesTotal}</p>
                  <p className="font-semibold text-black-base text-lg">
                    {formatCurrency(affiliate?.salesAmount / 100 || 0)}
                  </p>
                </div>
              </div>

              <div className="flex w-full flex-col gap-8">
                <div className="flex w-full flex-col gap-2">
                  <p className="font-medium text-black-base text-sm">{t.commission}</p>
                  <div className="flex w-full flex-col gap-4">
                    {affiliate?.offers?.map((offer) => (
                      <div
                        key={offer.offerId}
                        className="flex w-full items-center justify-between gap-5"
                      >
                        <p className="font-semibold text-2xl text-black-base">
                          {offer.affiliateCommission}%
                        </p>
                        <p className="truncate font-medium text-black-base text-sm capitalize">
                          {offer.name}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    void openEditCommisionModal(affiliate)
                    close()
                  }}
                  className="cursor-pointer font-medium text-[#4457FF] text-sm"
                >
                  {t.changeCommission}
                </button>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-center gap-4">
            <Button
              onClick={() => redirectPage(affiliate?.affiliateId, affiliate?.projectId)}
              className="flex min-w-[286px] items-center justify-center px-6 py-4"
            >
              {t.view}
            </Button>
            <Button onClick={close} type="button" variant="outlined" className="ring-0">
              {t.cancel}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    )
  },
)
