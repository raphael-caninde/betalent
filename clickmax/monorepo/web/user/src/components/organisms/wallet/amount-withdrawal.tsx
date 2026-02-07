import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/utils/format-currency'

interface AmountWithdrawalProps {
  availableBalance?: number
  pendingBalance?: number
  disabled?: boolean
}

export const AmountWithdrawal = ({
  availableBalance,
  pendingBalance,
  disabled,
}: AmountWithdrawalProps) => {
  const { t: translations } = useTranslation()
  const t = translations('Wallet.Amount', {
    returnObjects: true,
  })

  return (
    <div className="flex w-full flex-1 flex-col gap-2 rounded-[14px] bg-[#ffffffcc] p-6 shadow-box-shadow backdrop-blur-sm md:min-h-full">
      <div className="flex flex-col flex-wrap items-start justify-between gap-2 self-stretch md:flex-row">
        <div className="flex flex-1 flex-col items-start gap-2 md:min-w-[200px]">
          <p className="font-bold font-plus-jakarta-sans text-slate-10 text-sm">{t.available}</p>
          <h4
            className={cn('font-bold font-plus-jakarta-sans text-[#78BB00] text-[32px]', {
              'text-[#DEE0E2]': disabled,
            })}
          >
            {availableBalance ? formatCurrency(availableBalance / 100 || 0) : 'R$ 0,00'}
          </h4>
        </div>

        <div className="flex flex-col items-start gap-2 md:min-w-[200px]">
          <p className="font-bold font-plus-jakarta-sans text-slate-10 text-sm">{t.pending}</p>
          <h4
            className={cn('font-bold font-plus-jakarta-sans text-neutral-dark text-xl', {
              'text-[#DEE0E2]': disabled,
            })}
          >
            {pendingBalance ? formatCurrency(pendingBalance / 100 || 0) : 'R$ 0,00'}
          </h4>
        </div>

        <div className="flex flex-col items-start gap-2 md:min-w-[200px]">
          <p className="font-bold font-plus-jakarta-sans text-slate-10 text-sm">{t.total}</p>
          <h4
            className={cn('font-bold font-plus-jakarta-sans text-neutral-dark text-xl', {
              'text-[#DEE0E2]': disabled,
            })}
          >
            {pendingBalance || availableBalance
              ? formatCurrency(((pendingBalance || 0) + (availableBalance || 0)) / 100 || 0)
              : 'R$ 0,00'}
          </h4>
        </div>
      </div>
    </div>
  )
}
