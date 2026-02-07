import type { GetPendingRequests2xxDataItem } from '@clickmax/affiliates-sdk'
import { Button } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { openAcceptAffiliateModal, openRejectAffiliateModal } from '@/store/modals/open-modals'

export const ViewDetailsDrawer = NiceModal.create(
  ({ affiliate }: { affiliate: GetPendingRequests2xxDataItem }) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('AffiliatesRequests.ViewDetails', {
      returnObjects: true,
    })

    return (
      <Sheet open={visible} onOpenChange={close}>
        <SheetContent side="right" className="flex h-full flex-col gap-10 sm:max-w-[470px]">
          <SheetHeader>
            <SheetTitle>
              <div className="flex-col items-center gap-2">
                <p className="font-semibold text-black-base text-xs">{t.titleDrawer}</p>
                <p className="font-semibold text-black-base text-lg">{affiliate?.affiliateName}</p>
              </div>
            </SheetTitle>
            <span className="flex items-center gap-2 font-medium text-black-base text-sm">
              {t.email} <p className="text-gray-500">{affiliate?.email}</p>
            </span>
          </SheetHeader>
          <hr className="w-full" />
          <div className="flex w-full flex-col gap-8 rounded-lg bg-[#F8F9FA] px-4 py-10">
            <div className="flex-col items-center gap-2">
              <p className="font-semibold text-black-base text-sm">{t.project}</p>
              <p className="font-semibold text-black-base text-lg">{affiliate?.projectName}</p>
            </div>

            <hr />

            <div className="flex w-ful gap-8">
              <div className="flex flex-col gap-2">
                <p className="font-semibold text-black-base text-sm">{t.date}</p>
                <p className="font-medium text-gray-600 text-sm">{affiliate?.date}</p>
              </div>
              <div className="flex flex-col gap-2">
                <p className="font-semibold text-black-base text-sm">{t.origin}</p>
                <p className="font-medium text-gray-600 text-sm">Marketplace</p>
              </div>
            </div>

            <hr />

            <div className="flex flex-col gap-2">
              <p className="font-semibold text-black-base text-sm">{t.message}</p>
              <p className="font-medium text-gray-600 text-sm">{affiliate?.requestMessage}</p>
            </div>
          </div>
          <div className="mt-auto flex flex-col items-center gap-4 pt-9">
            <Button size="large" onClick={() => void openAcceptAffiliateModal({ affiliate })}>
              {t.approve}
            </Button>
            <Button
              size="large"
              colorScheme="red"
              onClick={() => void openRejectAffiliateModal({ affiliate })}
            >
              {t.reject}
            </Button>
            <Button variant="outlined" onClick={close} className="text-primary-800 ring-0">
              {t.cancel}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    )
  },
)
