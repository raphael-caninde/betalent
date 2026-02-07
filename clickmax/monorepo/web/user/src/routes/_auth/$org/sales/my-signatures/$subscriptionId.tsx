import { Button, Skeleton } from '@clickmax/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { format } from 'date-fns'
import { enUS, ptBR } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import StatusBadgeSubscription from '@/components/atoms/status-badge-subscription'
import LayoutContainer from '@/components/molecules/layout-container'
import NotFoundSubscriptionDetail from '@/components/organisms/sales/subscription-detail/not-found'
import { SubscriptionDetailTable } from '@/components/organisms/sales/subscription-detail/subscription-datail-table'
import { SubscriptionDetailCard } from '@/components/organisms/sales/subscription-detail/subscription-detail-card'
import { SubscriptionDetailCardItem } from '@/components/organisms/sales/subscription-detail/subscription-detail-card-item'
import useRouterHook from '@/hook/use-router'
import { useShowSubscription } from '@/services/payments/use-payment-query'
import { ArrowRotate, Share } from '@/shared/ui/icons'
import { openCancelSubscriptionModal } from '@/store/modals/open-modals'
import { formatCurrency } from '@/utils/format-currency'

export const Route = createFileRoute('/_auth/$org/sales/my-signatures/$subscriptionId')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations, i18n } = useTranslation()
  const t = translations('Sales.Header', { returnObjects: true })
  const t2 = translations('Sales.SubscriptionsDetails', { returnObjects: true })
  const tActions = translations('Sales.SubscriptionsDetails.Actions', { returnObjects: true })
  const tSubscriptionType = translations('CreateProduct.TypeOfCharge', {
    returnObjects: true,
  })

  const DATE_FORMAT_PATTERNS = {
    fullDateWithTime: {
      pt: "d 'de' MMMM 'de' yyyy 'às' HH:mm",
      en: "MMMM d, yyyy 'at' HH:mm",
    },
    shortDate: {
      pt: 'dd/MM/yyyy',
      en: 'MM/dd/yyyy',
    },
    shortDateWithTime: {
      pt: 'dd/MM/yyyy HH:mm:ss',
      en: 'MM/dd/yyyy HH:mm:ss',
    },
  }

  const locale = i18n.language.startsWith('pt') ? ptBR : enUS
  const formatPatternKey = i18n.language.startsWith('pt') ? 'pt' : 'en'

  const { orgSlug, subscriptionId } = useRouterHook()

  const {
    data: subscriptionData,
    isPending,
    isSuccess,
  } = useShowSubscription({
    subscriptionId: subscriptionId || '',
  })

  const breadcrumb = [
    {
      icon: <ArrowRotate className="h-4 w-4 self-end text-[#697077]" />,
      label: t.title,
      link: `/${orgSlug}/sales/my-signatures`,
    },
    {
      label: subscriptionData?.subscription.shortenCode || '',
      link: `/${orgSlug}/sales/my-signatures/${subscriptionId}`,
    },
  ]

  if (isPending) {
    return (
      <LayoutContainer
        buttonChildren={<Skeleton className="w-full rounded-[14px]" />}
        breadcrumb={breadcrumb}
      >
        <div className="flex flex-col gap-5">
          <Skeleton className="h-[390px] w-full rounded-[14px]" />
          <Skeleton className="h-[390px] w-full rounded-[14px]" />
          <Skeleton className="h-[390px] w-full rounded-[14px]" />
        </div>
      </LayoutContainer>
    )
  }

  return (
    <LayoutContainer
      buttonChildren={
        <div className="flex w-full items-center justify-between gap-4">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-4">
              <h1 className="font-bold font-plus-jakarta-sans text-[#1C2024] text-[32px]">
                {subscriptionData?.subscription.plan || ''}
              </h1>
            </div>

            {isSuccess && (
              <p className="font-inter font-normal text-[#989EA4] text-xs">{`${t2.Header.ApprovedOn} ${format(
                subscriptionData?.subscription.activationDate || new Date(),
                DATE_FORMAT_PATTERNS.fullDateWithTime[formatPatternKey],
                {
                  locale,
                },
              )}`}</p>
            )}
          </div>

          <Button
            size="small"
            className="flex w-[181px] min-w-[181px] items-center justify-center gap-3 text-nowrap border-[#ffffffb8] py-2.5 shadow-button-shadow ring-transparent disabled:bg-[#0000000a] disabled:text-[#00000014]"
            variant="outlined"
            disabled={subscriptionData?.subscription.status !== 'active'}
            onClick={() => {
              void openCancelSubscriptionModal({
                info: {
                  id: subscriptionData?.subscription.id || '',
                  name: subscriptionData?.subscription.plan || '',
                },
              })
            }}
          >
            {tActions.cancel}
          </Button>
        </div>
      }
      breadcrumb={breadcrumb}
    >
      <div className="flex flex-col gap-5">
        <SubscriptionDetailCard title={t2.SubscriptionInfo.title}>
          <div className="grid grid-cols-1 gap-[5px] lg:grid-cols-2">
            <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.code}
              content={subscriptionData?.subscription.shortenCode}
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.status}
              content={
                <StatusBadgeSubscription
                  status={
                    subscriptionData?.subscription.status as 'active' | 'canceled' | 'in_trial'
                  }
                />
              }
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.plan}
              content={
                <Link
                  to={`/${orgSlug}/products/my-products`}
                  className="flex items-center justify-center gap-1.5 font-semibold text-[#00AEFF] text-sm"
                >
                  {subscriptionData?.subscription.plan} <Share className="text-[#313335]" />
                </Link>
              }
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.activationDate}
              content={format(
                subscriptionData?.subscription.activationDate || new Date(),
                'dd/MM/yyyy HH:mm:ss',
              )}
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.value}
              content={formatCurrency((subscriptionData?.subscription.price || 0) / 100)}
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.dueDate}
              content={format(subscriptionData?.subscription.dueDay || new Date(), 'dd')}
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.periodicity}
              content={
                tSubscriptionType[
                  subscriptionData?.subscription.frequency as keyof typeof tSubscriptionType
                ]
              }
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.lastPurchase}
              content={format(
                subscriptionData?.subscription.activationDate || new Date(),
                'dd/MM/yyyy HH:mm:ss',
              )}
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.numberPurchases}
              content={subscriptionData?.subscription.purchasesCount}
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.nextPurchase}
              content={
                subscriptionData?.subscription.status === 'canceled'
                  ? '-'
                  : format(
                      subscriptionData?.subscription.nextPurchase || new Date(),
                      'dd/MM/yyyy HH:mm:ss',
                    )
              }
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.ltv}
              content={formatCurrency(subscriptionData?.subscription.ltv || 0)}
            />
            {/*   <SubscriptionDetailCardItem
              title={t2.SubscriptionInfo.canceled}
              content={
                dataDetail?.subscription?.cancelledAt
                  ? format(dataDetail.subscription?.cancelledAt, 'dd/MM/yyyy HH:mm:ss')
                  : '-'
              }
            /> */}
          </div>
        </SubscriptionDetailCard>

        <SubscriptionDetailCard title={t2.SubscriberInfo.title}>
          <div className="flex flex-col gap-[5px]">
            <SubscriptionDetailCardItem
              title={t2.SubscriberInfo.name}
              content={
                <Link
                  to={`/${orgSlug}/leads/${subscriptionData?.buyer.leadId}`}
                  className="flex items-center justify-center gap-1.5 font-semibold text-[#00AEFF] text-sm capitalize"
                  preload="intent"
                >
                  {subscriptionData?.buyer.name} <Share className="text-[#313335]" />
                </Link>
              }
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriberInfo.email}
              content={subscriptionData?.buyer.email}
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriberInfo.telephone}
              content={
                subscriptionData?.buyer.telephone
                  ? `${subscriptionData?.buyer.telephone.countryCode} (${subscriptionData?.buyer.telephone.areaCode}) ${subscriptionData?.buyer.telephone.number}`
                  : '-'
              }
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriberInfo.document}
              content={subscriptionData?.buyer.document}
            />
            <SubscriptionDetailCardItem
              title={t2.SubscriberInfo.birdDate}
              content={
                subscriptionData?.buyer?.birthDate
                  ? format(subscriptionData?.buyer?.birthDate, 'dd/MM/yyyy')
                  : '-'
              }
            />
          </div>
        </SubscriptionDetailCard>

        <SubscriptionDetailCard title={t2.PurchaseInfo.title}>
          <div className="flex flex-col gap-[5px]">
            {subscriptionData?.purchases.length === 0 ? (
              <NotFoundSubscriptionDetail />
            ) : (
              <SubscriptionDetailTable purchases={subscriptionData?.purchases || []} />
            )}
          </div>
        </SubscriptionDetailCard>
      </div>
    </LayoutContainer>
  )
}
