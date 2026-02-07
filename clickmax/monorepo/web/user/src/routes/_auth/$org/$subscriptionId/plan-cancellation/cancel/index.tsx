import { Button } from '@clickmax/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useSubscriptionCancelMutation } from '@/services/payments/use-payment-mutation'
import { useUserQuery } from '@/services/user/use-user-query'
import { openSupportModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/$subscriptionId/plan-cancellation/cancel/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Cancellation.Cancel', { returnObjects: true })

  const { orgSlug, subscriptionId } = useRouterHook()

  const { data: profile } = useUserQuery()

  const { mutateAsync: cancelSubscription, isPending } = useSubscriptionCancelMutation()

  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => {
      setProgress(90)
    }, 100)

    return () => clearTimeout(timer)
  }, [])

  const handleCancelSubscription = async () => {
    void cancelSubscription({ subscriptionId })
  }

  if (profile?.onGoingPlansSubscriptionChanges?.type === 'Cancel') {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center">
        <div className="flex h-full max-h-[721px] w-full max-w-[1238px] items-center justify-center rounded-3xl bg-[#ffffffb4]">
          <div className="flex w-full max-w-[700px] flex-col gap-10 text-center">
            <h2 className="font-bold text-[40px]">{t.titleCanceled}</h2>
            <p className="font-medium text-lg">
              {t.subtitleCanceled1}
              {profile?.access?.expireAt ? format(profile.access.expireAt, 'dd-MM-yyyy') : '-'},
              {t.subtitleCanceled2}
            </p>
            <p className="font-bold text-lg">{t.descriptionCanceled}</p>
            <div className="flex items-center justify-center gap-10">
              <Button
                asChild
                variant="outlined"
                className="flex min-w-full items-center gap-4 md:min-w-[280px]"
              >
                <Link to={`/${orgSlug}/creator/overview`}>
                  <Icons.ArrowRightv2 className="rotate-180 stroke-[#1F2123]" />
                  <p className="mx-auto flex-1 text-center font-inter font-medium text-sm">
                    {t.goBack}
                  </p>
                </Link>
              </Button>
              {/* <Button className="gradient-header-button-selected flex min-w-[280px] items-center gap-4">
                <p className="mx-auto flex-1 text-center font-inter font-medium text-sm text-white">
                  {t.reactivate}
                </p>
              </Button> */}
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

  return (
    <div className="flex w-full flex-col justify-center gap-5 p-5 md:gap-10 md:p-10">
      <div className="m-auto flex w-full max-w-[1440px] flex-col gap-10 rounded-3xl bg-white/50 p-5 md:p-10">
        <div>
          <p className="font-bold text-xl md:text-[40px]">{t.title}</p>
          {/* <p className="font-medium text-[#1F2123] text-sm md:text-lg">{t.subtitle}</p> */}
        </div>
        <div className="flex w-full flex-wrap gap-5 md:flex-nowrap">
          <div className="flex w-full flex-col gap-4 md:gap-10">
            <div className="w-full rounded-xl bg-gradient-to-r from-[#EE0051] to-[#03A0F000] p-[1px]">
              <div className="flex items-start gap-3 rounded-xl bg-white p-4">
                <Icons.AlertCircleV2 className="mt-2" fill="#EE0051" />
                <div>
                  <p className="font-medium text-[#EE0051] text-sm">{t.description}</p>
                  <p className="font-medium text-[#565C61] text-sm">
                    {t.description2}
                    <br />
                    <br />
                    {t.description3}
                  </p>
                </div>
              </div>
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
          <div className="flex w-full flex-col gap-4 md:gap-5">
            <div className="flex w-full flex-col gap-10 rounded-2xl bg-transparent p-0 md:p-10 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
              <div className="flex w-full flex-col gap-5 text-center">
                <div className="flex flex-col gap-2">
                  <p className="font-bold text-2xl">{t.info}</p>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FF5F86] to-[#FF0052] transition-all duration-1000 ease-in-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                  <p className="font-medium text-[#565C61] text-sm">{t.loading}</p>
                </div>
                <p className="font-medium text-lg">{t.isSure}</p>

                <div className="flex w-full flex-col gap-4">
                  <Button
                    asChild
                    colorScheme="black"
                    className="gradient-header-button-selected flex min-w-full items-center justify-center gap-2"
                  >
                    <Link to={`/${orgSlug}/settings/profile/plans`}>
                      <p className="text-center font-inter font-medium text-sm">{t.saveAccount}</p>
                    </Link>
                  </Button>
                  {/*  <Button
                    asChild
                    variant="outlined"
                    className="flex min-w-full items-center justify-center gap-2"
                  >
                    <Link to={`/${orgSlug}/${subscriptionId}/plan-cancellation/pause`}>
                      <p className="text-center font-inter font-medium text-sm">{t.pauseAccount}</p>
                    </Link>
                  </Button> */}
                  <Button
                    variant="outlined"
                    onClick={handleCancelSubscription}
                    disabled={isPending}
                    isLoading={isPending}
                    className="flex min-w-full items-center justify-center gap-2"
                  >
                    <p className="text-center font-inter font-medium text-[#FF0052] text-sm">
                      {t.cancelAccount}
                    </p>
                  </Button>
                </div>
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
