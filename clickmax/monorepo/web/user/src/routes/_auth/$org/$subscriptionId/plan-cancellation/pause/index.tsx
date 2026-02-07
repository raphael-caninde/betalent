import { Button } from '@clickmax/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import AvatarComponent from '@/components/atoms/avatar'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useSubscriptionPauseMutation } from '@/services/payments/use-payment-mutation'
import { useBuyerPurchasesQuery } from '@/services/payments/use-payment-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { openSupportModal } from '@/store/modals/open-modals'
import { formatCurrency } from '@/utils/format-currency'

export const Route = createFileRoute('/_auth/$org/$subscriptionId/plan-cancellation/pause/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Cancellation.Pause', { returnObjects: true })
  const t2 = translations('Profile.Plans', { returnObjects: true })

  const { orgSlug, subscriptionId } = useRouterHook()

  const { data: showBuyerPurchases } = useBuyerPurchasesQuery()
  const { data: user } = useUserQuery()

  const { mutateAsync: pauseSubscription, isPending } = useSubscriptionPauseMutation()

  const handlePauseSubscription = async () => {
    void pauseSubscription({ subscriptionId })
  }

  if (user?.onGoingPlansSubscriptionChanges?.status === 'paused') {
    return (
      <div className="flex h-screen w-full flex-col items-center gap-5 p-10">
        <div className="flex h-full max-h-[721px] w-full max-w-[1238px] flex-col items-center gap-10 rounded-3xl bg-[#ffffffb4] p-10">
          <div className="flex max-h-[80px] w-full gap-[10px]">
            <AvatarComponent
              src={user?.profile.imageUrl || ''}
              fallback={user?.profile.firstName[0] || ''}
              fallbackClassName="h-16 w-16 text-sm text-[#131416] font-bold"
              delayMs={600}
              className="h-16 min-h-full w-16 min-w-16"
            />

            <div className="flex flex-col justify-center gap-1">
              <p className="font-bold font-inter text-[#131416] text-sm leading-tight md:text-base">
                {user?.profile.firstName} {user?.profile.lastName}
              </p>
              <p className="font-inter font-normal text-[#697077] text-[10px] md:text-xs">
                {user?.profile.email}
              </p>
            </div>
          </div>
          <div className="flex w-full max-w-[1158px] flex-col items-center gap-10 text-center">
            <h2 className="font-bold text-[40px]">{t.titlePaused}</h2>
            <p className="font-medium text-lg">{t.subtitlePaused}</p>
            <div className="flex w-full max-w-[800px] flex-col gap-5">
              {showBuyerPurchases?.plans?.map((plan) => (
                <div key={plan.id} className="flex flex-col justify-end gap-2 bg-white">
                  <div className="flex items-center gap-4 rounded-2xl border border-[#00000018] p-6 md:gap-6">
                    <img src={plan.thumbnail} alt={plan.name} width={72} height={72} />
                    <div className="flex w-full justify-between">
                      <div className="flex w-full flex-col gap-3 text-start">
                        <p className="font-semibold text-base">
                          {t2.plan} {plan.name} {t.paused}
                        </p>

                        <p className="font-medium text-gray-500 text-sm">
                          {`${
                            t2.nextPayment + formatCurrency(plan.amount / 100 || 0)
                          } ${t2.day} ${format(plan.expireAt, 'dd/MM/yyyy')}`}
                        </p>
                      </div>

                      <p className="min-w-fit font-medium text-gray-500 text-sm">
                        •••• {plan.card?.lastDigits || '••••'}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/${orgSlug}/${subscriptionId}/plan-cancellation`}
                    className="ml-auto pr-2 font-medium text-xs"
                  >
                    {t.cancel}
                  </Link>
                </div>
              ))}
            </div>
            <p className="font-bold text-lg">{t.descriptionPaused}</p>
            {/* <div className="flex items-center justify-center gap-10">
              <Button className="gradient-header-button-selected flex min-w-[280px] items-center gap-4">
                <p className="mx-auto flex-1 text-center font-inter font-medium text-sm text-white">
                  {t.reactivate}
                </p>
              </Button>
            </div> */}
          </div>
        </div>
        <button
          type="button"
          onClick={() => openSupportModal()}
          className="btn cm-btn-ghost mx-auto flex w-max items-center justify-between gap-4 rounded-full py-3 pr-6 pl-3 font-inter font-medium text-[#1F2123] text-sm leading-none"
        >
          <Icons.HelpCircle className="h-4 w-4 stroke-[#313335]" />
          {t.support}
        </button>
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col justify-center gap-5 p-5 md:gap-10 md:p-10">
      <div className="m-auto flex w-full max-w-[1440px] flex-col gap-5 rounded-3xl bg-white/50 p-5 md:gap-10 md:p-10">
        <p className="font-bold text-xl md:text-[40px]">{t.title}</p>
        <div className="flex w-full flex-wrap gap-2 md:flex-nowrap md:gap-5">
          <div className="flex w-full flex-col gap-10">
            <div className="flex flex-col gap-2">
              <p className="font-bold text-base md:text-2xl">{t.subtitle}</p>
              <p className="font-medium text-[#565C61] text-xs md:text-sm">
                {t.description}
                <br />
                <br />
                {t.description2}
              </p>
            </div>

            <Button
              asChild
              variant="outlined"
              className="flex min-w-full items-center gap-4 md:min-w-[208px]"
            >
              <Link to={`/${orgSlug}/settings/profile/plans`}>
                <Icons.ArrowRightv2 className="rotate-180 stroke-[#1F2123]" />

                <p className="mx-auto flex-1 text-center font-inter font-medium text-sm">
                  {t.goBack}
                </p>
              </Link>
            </Button>
          </div>
          <div className="flex w-full max-w-[579px] flex-col gap-5">
            <div className="flex w-full flex-col gap-10 rounded-2xl bg-transparent p-4 md:p-10 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
              <div className="flex w-full flex-col gap-5">
                <div className="flex flex-col gap-2 text-center">
                  <p className="font-bold text-base md:text-2xl">{t.info}</p>
                  <p className="font-medium text-[#565C61] text-xs md:text-sm">{t.info2}</p>
                </div>

                <Button
                  onClick={handlePauseSubscription}
                  disabled={isPending}
                  isLoading={isPending}
                  colorScheme="black"
                  className="gradient-header-button-selected flex min-w-full items-center justify-center gap-2"
                >
                  <p className="text-center font-inter font-medium text-sm">{t.pauseAccount}</p>
                </Button>
              </div>
              <div className="m-auto flex gap-2">
                <Icons.ExclamationCircle className="stroke-[#313335]" />

                <p className="text-center font-normal text-[#1F2123] text-xs">
                  {t.notCancelAccount}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => openSupportModal()}
        className="btn cm-btn-ghost mx-auto flex w-max items-center justify-between gap-4 rounded-full py-3 pr-6 pl-3 font-inter font-medium text-[#1F2123] text-sm leading-none"
      >
        <Icons.HelpCircle className="h-4 w-4 stroke-[#313335]" />
        {t.support}
      </button>
    </div>
  )
}
