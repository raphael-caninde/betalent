import { Button } from '@clickmax/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { contactInfos } from '@/constants/contact-infos'
import useRouterHook from '@/hook/use-router'
import { useCancelPreview } from '@/services/payments/use-payment-query'
import { cn } from '@/shared/lib/classnames'
import { openSupportModal } from '@/store/modals/open-modals'

export const Route = createFileRoute('/_auth/$org/$subscriptionId/plan-cancellation/')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('Cancellation', { returnObjects: true })

  const { orgSlug, subscriptionId } = useRouterHook()

  const { data } = useCancelPreview()

  const items = Object.entries(data ?? {}).filter(([_, value]) => value > 0)

  type StepKey = 'default' | 'step1' | 'step2' | 'step3' /* | 'step4' */

  const [selectedStep, setSelectedStep] = useState<StepKey>('default')

  function CourseSection() {
    return (
      <>
        <img
          className="h-full min-h-auto w-full rounded-md md:min-h-[326px]"
          src="/images/dashboard/bg-desafio100k-2.png"
          alt="Desafio 100k"
        />
        <div className="flex flex-col gap-1 md:gap-2">
          <p className="font-bold text-2xl">{t.CourseSection.title}</p>
          <p className="font-medium text-[#565C61] text-xs">{t.CourseSection.description}</p>
          <p className="font-medium text-[#565C61] text-xs">{t.CourseSection.description2}</p>
          <p className="font-medium text-[#565C61] text-xs">{t.CourseSection.description3}</p>
        </div>

        <Button
          asChild
          colorScheme="black"
          className="gradient-header-button-selected flex min-w-full items-center justify-center gap-1 md:gap-2"
        >
          <a href="https://www.odesafio100k.com.br/desafio" target="_blank" rel="noreferrer">
            <p className="text-center font-inter font-medium text-sm">{t.CourseSection.btn}</p>
            <Icons.ArrowRightv2 className="stroke-[#D4FF00]" />
          </a>
        </Button>
      </>
    )
  }

  const steps: Record<
    StepKey,
    {
      title?: string
      subTitle: string
      description: string | JSX.Element
      video: string
      context: JSX.Element
    }
  > = {
    default: {
      subTitle: t.steps.default.subtitle,
      description: t.steps.default.description,
      video:
        'https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=f5f82d1f-b2aa-49e6-a0d5-9f2edaeda587',
      context: (
        <div className="flex w-full flex-col gap-6">
          <div className="flex w-full items-center justify-between">
            <div>
              <p className="font-bold text-[#1F2123] text-xs md:text-sm">
                {t.steps.default.context.step1}
              </p>
              <p className="font-normal text-[494B4F] text-xs">
                {t.steps.default.context.step1Description}
              </p>
            </div>
            <Button variant="outlined" onClick={() => setSelectedStep('step1')}>
              {t.steps.default.context.btn}
            </Button>
          </div>
          <div className="flex w-full items-center justify-between">
            <div>
              <p className="font-bold text-[#1F2123] text-sm">{t.steps.default.context.step2}</p>
              <p className="font-normal text-[494B4F] text-xs">
                {t.steps.default.context.step2Description}
              </p>
            </div>
            <Button variant="outlined" onClick={() => setSelectedStep('step2')}>
              {t.steps.default.context.btn}
            </Button>
          </div>
          <div className="flex w-full items-center justify-between">
            <div>
              <p className="font-bold text-[#1F2123] text-sm">{t.steps.default.context.step3}</p>
              <p className="font-normal text-[494B4F] text-xs">
                {t.steps.default.context.step3Description}
              </p>
            </div>
            <Button variant="outlined" onClick={() => setSelectedStep('step3')}>
              {t.steps.default.context.btn}
            </Button>
          </div>
          {/*   <div className="flex w-full items-center justify-between">
            <div>
              <p className="font-bold text-[#1F2123] text-sm">{t.steps.default.context.step4}</p>
              <p className="font-normal text-[494B4F] text-xs">
                {t.steps.default.context.step4Description}
              </p>
            </div>
            <Button variant="outlined" onClick={() => setSelectedStep('step4')}>
              {t.steps.default.context.btn}
            </Button>
          </div> */}
        </div>
      ),
    },
    step1: {
      title: t.steps.step1.title,
      subTitle: t.steps.step1.subtitle,
      description: (
        <>
          {t.steps.step1.description}
          <br />
          <br />
          {t.steps.step1.description2}
        </>
      ),
      video:
        'https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=7938ded3-0646-4cdb-98c6-d1d09bacf85b',
      context: <div className="flex w-full flex-col gap-5 md:gap-10">{CourseSection()}</div>,
    },
    step2: {
      title: t.steps.step2.title,
      subTitle: t.steps.step2.subtitle,
      description: (
        <>
          {t.steps.step2.description}
          <br />
          <br />
          {t.steps.step2.description2}
        </>
      ),
      video:
        'https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=af520bac-166a-4f75-83b8-29d6f7d2146c',
      context: (
        <div className="flex w-full flex-col gap-6">
          <div className="flex w-full flex-wrap items-center justify-center gap-2 md:justify-between">
            <div>
              <p className="font-bold text-[#1F2123] text-xs md:text-sm">
                {t.steps.step2.context.title}
              </p>
              <p className="font-normal text-[494B4F] text-xs">
                {t.steps.step2.context.description}
              </p>
            </div>
            <Button asChild variant="outlined">
              <a
                target="_blank"
                href={`${contactInfos.wppLink}?text=Ol%C3%A1!%20Ainda%20n%C3%A3o%20faturo%20o%20suficiente%20e%20gostaria%20de%20explorar%20outras%20op%C3%A7%C3%B5es%20de%20plano%20para%20minha%20conta.%20Pode%20me%20ajudar%3F`}
                rel="noreferrer"
              >
                {t.steps.step2.context.btn}
              </a>
            </Button>
          </div>
          <hr />
          {CourseSection()}
        </div>
      ),
    },
    step3: {
      title: t.steps.step3.title,
      subTitle: t.steps.step3.subtitle,
      description: t.steps.step3.description,
      video:
        'https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=4f112b72-cfca-485c-a6ae-ed947e6fdb0b',
      context: (
        <div className="flex w-full flex-col gap-6">
          <div className="flex w-full flex-wrap items-center justify-center gap-2 md:flex-nowrap md:justify-between">
            <div>
              <p className="font-bold text-[#1F2123] text-xs md:text-sm">
                {t.steps.step3.context.title}
              </p>
              <p className="font-normal text-[494B4F] text-xs">
                {t.steps.step3.context.description}
              </p>
            </div>
            <Button asChild variant="outlined">
              <a
                href="https://login.circle.so/sign_in?request_host=comunidade-clickmax-2dfc66.circle.so"
                target="_blank"
                rel="noreferrer"
              >
                {t.steps.step3.context.btn}
              </a>
            </Button>
          </div>
          <div className="flex w-full flex-wrap items-center justify-center gap-2 md:flex-nowrap md:justify-between">
            <div>
              <p className="font-bold text-[#1F2123] text-xs md:text-sm">
                {t.steps.step3.context.title2}
              </p>
              <p className="font-normal text-[494B4F] text-xs">
                {t.steps.step3.context.description2}
              </p>
            </div>
            <Button asChild variant="outlined">
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSebTQS4ZVNYchLvhhDdUyX78u77T0b0PSXrnkyTdP2q9_pxzQ/viewform?usp=dialog"
                target="_blank"
                rel="noreferrer"
              >
                {t.steps.step3.context.btn}
              </a>
            </Button>
          </div>
          <hr />
          {CourseSection()}
        </div>
      ),
    },
    /*    step4: {
      title: t.steps.step4.title,
      subTitle: t.steps.step4.subtitle,
      description: (
        <>
          {t.steps.step4.description}
          <br />
          <br />
          {t.steps.step4.description2}
        </>
      ),
      video:
        'https://player-vz-2cdebb25-226.tv.pandavideo.com.br/embed/?v=4fee8c54-03c2-4fa3-ace9-8de81c1af3bb',
      context: (
        <div className="flex w-full flex-col gap-5 md:gap-10">
          <div className="flex w-full flex-wrap items-center justify-center gap-2 md:flex-nowrap md:justify-between">
            <div>
              <p className="font-bold text-[#1F2123] text-xs md:text-sm">
                {t.steps.step4.context.title}
              </p>
              <p className="font-normal text-[494B4F] text-xs">
                {t.steps.step4.context.description}
              </p>
            </div>
            <Button asChild variant="outlined">
              <Link to={`/${orgSlug}/${subscriptionId}/plan-cancellation/pause`}>
                {t.steps.step4.context.btn}
              </Link>
            </Button>
          </div>
          <hr />
          {CourseSection()}
        </div>
      ),
    }, */
  }

  const isDefault = selectedStep === 'default'
  const strokeColor = isDefault ? '#D4FF00' : '#1F2123'

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [selectedStep])

  return (
    <div className="flex w-full flex-col justify-center gap-5 p-2 md:gap-10 md:p-5">
      <div className="m-auto flex w-full max-w-[1440px] flex-col gap-5 rounded-3xl bg-white/50 p-4 md:gap-10 md:p-10">
        <iframe
          id="panda-f5f82d1f-b2aa-49e6-a0d5-9f2edaeda587"
          title="reel"
          className="h-full min-h-auto w-full rounded-md md:min-h-[754px]"
          src={steps[selectedStep].video}
          allow="accelerometer;gyroscope;autoplay;encrypted-media;picture-in-picture"
          allowFullScreen
          width="720"
          height="360"
        />
        {selectedStep === 'default' ? (
          <p className="font-bold text-xl md:text-[40px]">{t.whyCancel}</p>
        ) : (
          <button
            type="button"
            onClick={() => setSelectedStep('default')}
            className="mr-auto font-bold text-[#989EA4] text-xl"
          >
            {t.whyCancel}
          </button>
        )}
        <div className="flex w-full flex-wrap gap-5 md:flex-nowrap">
          <div className="flex w-full flex-col gap-10">
            {steps[selectedStep].title && (
              <p className="font-bold text-xl md:text-[40px]">{steps[selectedStep].title}</p>
            )}

            <div className="flex w-full flex-col gap-5 md:gap-10">
              <div className="flex flex-col gap-1 md:gap-2">
                <p className="font-bold text-base md:text-2xl">{steps[selectedStep].subTitle}</p>
                <p className="font-inter font-medium text-[#565C61] text-xs md:text-sm">
                  {steps[selectedStep].description}
                </p>
              </div>
              <div className="w-full rounded-xl bg-gradient-to-r from-[#FEA400] to-[#03A0F000] p-[1px]">
                <div className="flex items-start gap-3 rounded-xl bg-white p-2 md:p-4">
                  <Icons.AlertCircleV2 className="mt-2" fill="#FEA400" />
                  <div>
                    <p className="font-medium text-[#FEA400] text-xs md:text-sm">{t.lostData}</p>
                    <ul className="list-disc pl-5 font-semibold text-[#697077] text-xs md:text-sm">
                      {items.map(([key, value]) => (
                        <li key={key}>
                          {value} {t[key as keyof typeof t] as string}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <Button
                asChild
                className={cn(
                  'flex min-w-full items-center justify-center gap-4 md:min-w-[208px]',
                  isDefault && 'gradient-header-button-selected',
                )}
                {...(isDefault ? { colorScheme: 'black' } : { variant: 'outlined' })}
              >
                <Link to={`/${orgSlug}/settings/profile/plans`}>
                  <Icons.ArrowRightv2 className={`stroke-[${strokeColor}] rotate-180`} />

                  <p className="text-center font-inter font-medium text-xs md:flex-1 md:text-sm">
                    {t.back}
                  </p>
                </Link>
              </Button>
            </div>
          </div>
          <div className="flex w-full max-w-[664px] flex-col gap-5">
            <div className="flex w-full flex-col gap-5 rounded-2xl bg-transparent p-0 md:gap-10 md:p-10 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
              {steps[selectedStep].context}
              <div className="m-auto flex gap-1 md:gap-2">
                <Icons.ExclamationCircle className="stroke-[#313335]" />

                <p className="text-center font-normal text-[#1F2123] text-xs">
                  {t.notAccountCanceled}
                </p>
              </div>
            </div>

            {!isDefault && (
              <div className="flex w-full flex-wrap items-center justify-center gap-2 md:justify-end">
                {/*  <Link
                  to={`/${orgSlug}/${subscriptionId}/plan-cancellation/pause`}
                  className="px-4 py-1 font-medium text-[#1F2123] text-sm"
                >
                  {t.pauseAccount}
                </Link> */}
                <Link
                  to={`/${orgSlug}/${subscriptionId}/plan-cancellation/cancel`}
                  className="px-4 py-1 font-medium text-[#1F2123] text-sm"
                >
                  {t.cancelAccount}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => openSupportModal()}
        className="btn cm-btn-ghost mx-auto flex w-max items-center justify-between gap-4 rounded-full py-3 pr-6 pl-3 font-inter font-medium text-[#1F2123] text-xs leading-none md:text-sm"
      >
        <Icons.HelpCircle className="h-4 w-4 stroke-[#313335]" />
        {t.support}
      </button>
    </div>
  )
}
