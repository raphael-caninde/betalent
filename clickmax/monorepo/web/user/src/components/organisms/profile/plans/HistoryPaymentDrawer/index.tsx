import type { GetBuyerPurchases2xxPlansItemInvoicesItem } from '@clickmax/payments-sdk'
import NiceModal from '@ebay/nice-modal-react'
import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { Sheet, SheetContent, SheetHeader } from '@/shared/ui/sheet'
import { formatCurrency } from '@/utils/format-currency'

export const HistoryPaymentDrawer = NiceModal.create(
  ({ invoices }: { invoices: GetBuyerPurchases2xxPlansItemInvoicesItem[] }) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('Profile.Drawers.HistoryPayment', {
      returnObjects: true,
    })

    return (
      <Sheet open={visible} onOpenChange={close}>
        <SheetContent
          side="right"
          className="flex h-full flex-col items-start justify-start rounded-none bg-[#fff] sm:max-w-[470px]"
        >
          <SheetHeader className="pb-12 font-semibold text-[#1c2024] text-base md:text-xl">
            {t.title}
          </SheetHeader>
          <div className="flex justify-between pb-[9px]">
            <p className="text-subtitle">{t.details}</p>
            <p className="text-subtitle">{t.value}</p>
          </div>
          <ul className="w-full pb-12">
            {invoices?.map((order) => (
              <li key={order.id} className="flex w-full items-center justify-between py-3">
                <div>
                  <p className="pb-2 font-semibold text-sm">
                    {format(order.createdAt, 'dd/MM/yyyy')}
                  </p>
                  <p className="font-semibold text-sm">{t.purchase}</p>
                </div>
                <p className="font-semibold text-sm">{formatCurrency(order.amount / 100 || 0)}</p>
              </li>
            ))}
          </ul>
        </SheetContent>
      </Sheet>
    )
  },
)
