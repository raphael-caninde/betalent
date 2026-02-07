import { Button, SectionBox } from '@clickmax/ui'
import * as IconPhosphor from '@phosphor-icons/react'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import StatusBadge, { type statusColors } from '@/components/atoms/status-badge'
import Tooltip from '@/components/atoms/tooltip'
import LayoutContainer from '@/components/molecules/layout-container'
import Table from '@/components/organisms/profile/plans/Table'
import { contactInfos } from '@/constants/contact-infos'
import { useCancelBannerStatus } from '@/hook/use-cancel-banner-status'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import {
  useBuyerPurchasesQuery,
  useGetUserTransactionsDebtQuery,
  useListUserTransactionsQuery,
} from '@/services/payments/use-payment-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { openHistoryPaymentDrawer } from '@/store/drawers/open-drawers'
import { openAddCardPaymentModal } from '@/store/modals/open-modals'
import { formatCurrency } from '@/utils/format-currency'
import { getPaymentIcon } from '@/utils/get-payment-method-icon'

export const Route = createFileRoute('/_auth/$org/account/')({
  component: Plans,
})

function Plans() {
  const { t: translations } = useTranslation()
  const t = translations('Profile.Plans', { returnObjects: true })

  const navigate = useNavigate()

  const { data: showBuyerPurchases } = useBuyerPurchasesQuery()
  const { data: listUserTransactions } = useListUserTransactionsQuery()
  const { data: getUserTransactionsDebt } = useGetUserTransactionsDebtQuery()
  const { data: user } = useUserQuery()

  const { orgSlug } = useRouterHook()
  const { openTooltip } = useCopyToClipboard()

  const { status } = useCancelBannerStatus(
    user?.access?.expireAt,
    user?.access?.expired,
    user?.access?.isPlanExpired,
  )

  useEffect(() => {
    if (status !== 'expired') {
      void navigate({ to: `/${orgSlug}/creator/overview` })
    }
  }, [status])

  const rows = listUserTransactions?.transactions?.map((list, index) => {
    return [
      {
        item: (
          <Tooltip
            message={list.externalId}
            side="top"
            open={openTooltip[index]}
            delayDuration={100}
          >
            <p className="font-normal text-[#03A0F0] text-xs">{list.externalId}</p>
          </Tooltip>
        ),
      },
      {
        item: (
          <p className={cn('min-w-[150px]', list.status === 'failed' && 'text-[#A30049]')}>
            {format(list.createdAt, 'dd/MM/yyyy')}
          </p>
        ),
      },
      {
        item: (
          <Tooltip message={list.planName} side="top" open={openTooltip[index]} delayDuration={100}>
            <p
              className={cn('min-w-[200px] truncate', list.status === 'failed' && 'text-[#A30049]')}
            >
              {list.planName}
            </p>
          </Tooltip>
        ),
      },
      {
        item: (
          <p
            className={cn(
              'min-w-[120px] text-center',
              list.status === 'failed' && 'text-[#A30049]',
            )}
          >
            {list.amount ? formatCurrency(list.amount / 100 || 0) : '-'}
          </p>
        ),
      },
      {
        item: (
          <p
            className={cn(
              'flex max-w-[50px] justify-center',
              list.status === 'failed' && 'text-[#A30049]',
            )}
          >
            {getPaymentIcon(list.type)}
          </p>
        ),
      },
      {
        item: (
          <StatusBadge
            status={list.status as keyof typeof statusColors}
            className="flex min-w-[94px] justify-center text-xs"
          >
            {t[list.status as 'trial' | 'paid' | 'failed' | 'canceled' | 'pending']}
          </StatusBadge>
        ),
      },
    ]
  })

  const breadcrumb = [
    {
      icon: <IconPhosphor.CurrencyDollar />,
      label: t.myPlan,
      link: `/${orgSlug}/account`,
    },
  ]

  return (
    <LayoutContainer title={t.myPlan} breadcrumb={breadcrumb} className="md:w-full">
      <div className="flex flex-col gap-8 rounded-2xl bg-transparent p-6 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        <SectionBox.Assembled title={t.myPlan} subtitle={t.planDescription}>
          <div className="flex flex-col gap-5">
            {showBuyerPurchases?.plans?.map((plan) => (
              <div
                key={plan.id}
                className="flex items-center gap-4 rounded-2xl border border-[#d3d3d3b9] p-6 md:gap-6"
              >
                <img src={plan.thumbnail} alt={plan.name} width={72} height={72} />
                <div className="flex w-full items-center justify-between">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-base">
                        {t.plan} {plan.name}
                      </p>
                    </div>
                    {status === 'expired' ? (
                      user?.profile.status === 'canceled' ? (
                        <div className="flex flex-col gap-2">
                          <p className="flex max-w-[380px] items-center gap-2 font-medium text-[#FF0052] text-sm">
                            <Icons.Warning className="text-[#FF0052]" width={24} height={24} />
                            {t.planCanceled}
                          </p>
                          <span className="font-medium text-xs">
                            {t.supportText}
                            <a
                              href={`${contactInfos.wppLink}?text=Ol%C3%A1,%20gostaria%20de%20informa%C3%A7%C3%B5es%20sobre%20reativar%20minha%20assinatura`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#03a0f0]"
                            >
                              {t.clickHere}
                            </a>
                          </span>
                        </div>
                      ) : (
                        <p className="flex max-w-[380px] items-center gap-2 font-medium text-[#FF0052] text-sm">
                          <Icons.Warning className="text-[#FF0052]" width={24} height={24} />
                          {t.planExpired}
                        </p>
                      )
                    ) : (
                      <p className="font-medium text-gray-500 text-sm">
                        {user?.access?.features?.plan_type === 'mifge' ? (
                          <>
                            {t.expirationDate} <br />
                            {format(plan.expireAt, 'dd/MM/yyyy')}
                          </>
                        ) : (
                          <>
                            {t.nextPayment} <br />
                            {formatCurrency(plan.amount / 100 || 0)} {t.day}{' '}
                            {format(plan.expireAt, 'dd/MM/yyyy')}
                          </>
                        )}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-4">
                    <p className="font-medium text-gray-500 text-sm">
                      •••• {plan.card?.lastDigits || '••••'}
                    </p>
                    {/* {plan.invoices.length > 0 && (
                    <button
                      type="button"
                      onClick={() => void openHistoryPaymentDrawer({ invoices: plan.invoices })}
                      className="cursor-pointer font-semibold text-[#1c2024] text-xs"
                    >
                      {t.paymentHistory}
                    </button>
                  )} */}
                    {/* {plan.card && plan.type !== 'transaction' && (
                    <button
                      type="button"
                      onClick={() => void openListCreditCarsDrawer(plan)}
                      className="cursor-pointer font-semibold text-primary-800 text-xs"
                    >
                      {t.listCards}
                    </button>
                  )} */}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionBox.Assembled>
        {showBuyerPurchases?.addons && showBuyerPurchases?.addons.length > 0 && (
          <SectionBox.Assembled title={t.packages} subtitle={t.packagesDescription}>
            <div className="flex w-full flex-col gap-8">
              {showBuyerPurchases?.addons?.map((addon) => (
                <div key={addon.id} className="flex w-full items-center justify-between gap-6">
                  <img src={addon.thumbnail} alt={addon.name} width={72} height={72} />
                  <div className="flex w-full items-center justify-between">
                    <div className="flex flex-col gap-3">
                      <p className="font-semibold text-black-base text-lg">Add-on {addon.name}</p>
                      <p className="font-medium text-gray-500 text-sm">
                        {t.nextPayment} <br /> {formatCurrency(addon.amount / 100 || 0)} {t.day}{' '}
                        {format(addon.expireAt, 'dd/MM/yyyy')}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-4">
                      <div className="flex items-center gap-2">
                        <Icons.CreditCard />

                        <p className="font-medium text-gray-500 text-sm">
                          •••• {addon.card?.lastDigits || '••••'}
                        </p>
                      </div>
                      {addon.invoices.length > 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            void openHistoryPaymentDrawer({
                              invoices: addon.invoices,
                            })
                          }
                        >
                          <p className="cursor-pointer font-semibold text-[#1c2024] text-xs">
                            {t.paymentHistory}
                          </p>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </SectionBox.Assembled>
        )}
        {rows && rows.length > 0 && (
          <div className="cm-box flex w-full flex-col gap-8 shadow-box-shadow">
            <div className="flex w-full justify-between">
              <div className="flex flex-col gap-6">
                <p className="cm-box-title font-bold">{t.statusPayment}</p>
                <p className="cm-box-item-subtitle">{t.statusInfo}</p>
              </div>
              {!!getUserTransactionsDebt?.totalDebt && (
                <div className="flex w-full max-w-[665px] flex-col gap-4">
                  <div className="flex w-full max-w-[665px] items-start justify-between rounded-2xl border border-gray-400 p-6">
                    <div className="flex flex-col gap-1">
                      <p className="font-medium text-black-base text-sm">{t.currentBalance}</p>
                      <p className="font-semibold text-2xl text-black-base">
                        {formatCurrency(getUserTransactionsDebt?.totalDebt / 100)}
                      </p>
                      {/* <p className="text-xs font-semibold text-gray-400">
                  * Esse valor pode ser parcelado em até 12x de R$12,90
                </p> */}
                    </div>
                    <Button
                      className="min-w-[169px]"
                      onClick={() => void openAddCardPaymentModal()}
                    >
                      {t.payNow}
                    </Button>
                  </div>
                  <div className="flex w-full items-center gap-4">
                    <p className="font-medium text-xs">{t.dontRecognize}</p>
                    <a
                      href={contactInfos.wppLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="cursor-pointer font-semibold text-[#03A0F0] text-xs"
                    >
                      {t.support}
                    </a>
                  </div>
                </div>
              )}
            </div>
            <div className="rounded-2xl bg-transparent p-3 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
              <Table rows={rows} />
            </div>
          </div>
        )}
      </div>
    </LayoutContainer>
  )
}
