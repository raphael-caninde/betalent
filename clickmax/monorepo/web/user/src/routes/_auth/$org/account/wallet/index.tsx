import { Skeleton } from '@clickmax/ui'
import { CurrencyDollarSimple } from '@phosphor-icons/react'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import LayoutContainer from '@/components/molecules/layout-container'
import { TableBoxShadow } from '@/components/molecules/table/box-shadow'
import { AccountAlert } from '@/components/organisms/wallet/account-alert'
import { AmountWithdrawal } from '@/components/organisms/wallet/amount-withdrawal'
import TableWithdraws from '@/components/organisms/wallet/table'
import { WithdrawalData } from '@/components/organisms/wallet/withdrawal-data'
import useRouterHook from '@/hook/use-router'
import { useSellerBalanceQuery, useSellerQuery } from '@/services/payments/use-payment-query'

export const Route = createFileRoute('/_auth/$org/account/wallet/')({
  component: Wallet,
})

function Wallet() {
  const { t: translations } = useTranslation()
  const t = translations('Profile.Wallet', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const { data: showBalance, isPending: isPendingBalance } = useSellerBalanceQuery()
  const { data: showSeller, isPending: isPendingSeller } = useSellerQuery()

  const breadcrumb = [
    {
      icon: <CurrencyDollarSimple />,
      label: t.title,
      link: `/${orgSlug}/sales/wallet`,
    },
  ]

  return (
    <LayoutContainer title={t.title} breadcrumb={breadcrumb} className="md:w-full">
      {isPendingBalance || isPendingSeller ? (
        <Skeleton className="h-[400px] w-full rounded-[4px]" />
      ) : (
        <div className="flex w-full flex-col flex-wrap justify-between gap-5">
          {showSeller?.bankAccount === undefined && <AccountAlert />}

          <div className="flex w-full flex-col items-center gap-4 self-stretch md:flex-row md:items-start">
            <AmountWithdrawal
              availableBalance={showBalance?.balance}
              pendingBalance={showBalance?.accountBalance}
              disabled={showSeller?.bankAccount === undefined}
            />
            <WithdrawalData sellerInfo={showSeller} />
            <div />
          </div>

          <TableBoxShadow className="rounded-2xl p-4">
            <TableWithdraws />
          </TableBoxShadow>
        </div>
      )}
    </LayoutContainer>
  )
}
