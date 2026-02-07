import { Button } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'
import Footer from '../../auth/footer'

export default function Plans() {
  const [tab, setTab] = useState<'monthly' | 'yearly'>('yearly')
  const navigate = useNavigate()

  const { t: translations } = useTranslation()
  const t = translations('Plans', { returnObjects: true })
  const { t: tPlans } = useTranslation(undefined, { keyPrefix: 'Plans' })
  const tEnterprise = translations('Profile.Plans.PlansList', { returnObjects: true })

  const prices: Record<
    'monthly' | 'yearly',
    Record<'personal' | 'business' | 'enterprise', string>
  > = {
    monthly: {
      personal: 'R$297',
      business: 'R$597',
      enterprise: 'Plano personalizado',
    },
    yearly: {
      personal: 'R$197',
      business: 'R$479',
      enterprise: 'Plano personalizado',
    },
  }

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-8 p-12">
      <Icons.ClickmaxV2 className="w-[150px]" />
      <div className="container flex flex-col items-start gap-6 md:gap-12 lg:items-center">
        <div className="flex flex-col items-start lg:items-center">
          <span className="font-bold text-black-base/60 text-lg">{t.title}</span>
          <h2 className="mt-2 w-full max-w-[30ch] text-left font-manrope font-semibold text-3xl text-zinc-700 leading-tight lg:text-center lg:text-[54px] lg:leading-[59.40px]">
            <Trans
              t={tPlans}
              i18nKey="subtitle"
              components={{
                custom: <span className="text-[#AABC00]" key="1" />,
              }}
            />
          </h2>
        </div>
        <div className="flex w-full flex-col items-center gap-12">
          <div className="flex h-auto w-full max-w-[620px] justify-center rounded-full bg-white p-1 md:grid md:grid-cols-2">
            <button
              type="button"
              className={`flex h-14 w-full items-center justify-center rounded-full px-2 py-2 font-medium text-sm ring-offset-background transition-all duration-300 ease-in-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${tab === 'monthly' ? 'border border-black-base bg-[#697077] shadow-[0px_0px_6px_0px_rgba(0,0,0,0.25)]' : ''}`}
              onClick={() => setTab('monthly')}
            >
              <p
                className={cn(
                  'font-bold text-xl leading-tight transition-colors duration-300 ease-in-out',
                  tab === 'monthly' ? 'text-white' : 'text-[#363940]',
                )}
              >
                {t.monthly}
              </p>
            </button>
            <button
              type="button"
              className={`flex h-14 w-full items-center justify-center gap-12 rounded-full px-2 py-2 font-medium text-sm ring-offset-background transition-all duration-300 ease-in-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${tab === 'yearly' ? 'border border-black-base bg-[#697077] shadow-[0px_0px_6px_0px_rgba(0,0,0,0.25)]' : ''}`}
              onClick={() => setTab('yearly')}
            >
              <p
                className={cn(
                  'font-bold text-xl leading-tight transition-colors duration-300 ease-in-out',
                  tab === 'yearly' ? 'text-white' : 'text-[#363940]',
                )}
              >
                {t.yearly}
              </p>
              <div
                className={cn(
                  'rounded-full px-3 py-2 transition-colors duration-300 ease-in-out',
                  tab === 'yearly' ? 'bg-[#FFFFFF1F]' : 'bg-[#697077]',
                )}
              >
                <p className="font-medium text-[#DDFC68] text-sm leading-tight transition-colors duration-300 ease-in-out">
                  {t.upTo} 30%
                </p>
              </div>
            </button>
          </div>

          <div className="mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
            <div className="flex flex-col gap-8 lg:flex-row">
              {/* Personal Mensal */}
              <div className="flex flex-col rounded-2xl shadow-md sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
                <div className="flex w-full flex-col gap-8 rounded-2xl bg-white p-8 shadow-md">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-4">
                      <p className="font-bold font-manrope text-3xl text-black-base">
                        {t.PlanInfo.Personal.title}
                      </p>
                      <p className="w-full max-w-[28ch] font-manrope font-semibold text-black-base/50 text-sm">
                        {t.PlanInfo.Personal.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 md:gap-[31px]">
                    <div className="flex flex-col">
                      <div className="flex items-end gap-1">
                        <span className="font-manrope font-semibold text-3xl text-[#494e5b] leading-none md:text-[42px]">
                          {prices[tab].personal}
                        </span>
                        <span className="font-manrope font-medium text-[#707987] text-sm leading-tight md:text-base">
                          /mês
                        </span>
                      </div>
                    </div>
                  </div>

                  <a
                    href={`${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-personal-anual`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button size="large" className="w-full">
                      {t.button}
                    </Button>
                  </a>
                </div>

                <div className="flex flex-col gap-4 px-8 py-12">
                  <div className="flex flex-col text-black-base/70">
                    <p className="flex font-bold font-manrope text-sm leading-none md:text-base">
                      {t.PlanInfo.Personal.Features.project}
                    </p>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Personal.Features.funnels}
                    </p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">
                        {t.PlanInfo.Personal.unlimited}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Personal.Features.pages}</p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">
                        {t.PlanInfo.Personal.unlimited}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Personal.Features.cloakers}
                    </p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">
                        {t.PlanInfo.Personal.unlimited}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Personal.Features.products}
                    </p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">
                        {t.PlanInfo.Personal.unlimited}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Personal.Features.templates}
                    </p>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Personal.Features.shared}
                    </p>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Personal.Features.leads}</p>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Personal.Features.broadcasting}
                    </p>
                  </div>
                </div>
              </div>

              {/* Business Mensal */}
              <div className="flex flex-col rounded-2xl shadow-md sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
                <div className="flex w-full flex-col gap-8 rounded-2xl bg-white p-8 shadow-md">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-4">
                      <p className="font-bold font-manrope text-3xl text-black-base">
                        {t.PlanInfo.Teams.title}
                      </p>
                      <p className="w-full max-w-[28ch] font-manrope font-semibold text-black-base/50 text-sm">
                        {t.PlanInfo.Teams.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 md:gap-[31px]">
                    <div className="flex flex-col">
                      <div className="flex items-end gap-1">
                        <span className="font-manrope font-semibold text-3xl text-[#494e5b] leading-none md:text-[42px]">
                          {prices[tab].business}
                        </span>
                        <span className="font-manrope font-medium text-[#707987] text-sm leading-tight md:text-base">
                          /mês
                        </span>
                      </div>
                    </div>
                  </div>
                  <a
                    href={`${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-business-anual`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button size="large" className="w-full">
                      {t.button}
                    </Button>
                  </a>
                </div>

                <div className="flex flex-col gap-4 px-8 py-12">
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.project}</p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">{t.PlanInfo.unlimited}</p>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.funnels}</p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">{t.PlanInfo.unlimited}</p>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.pages}</p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">{t.PlanInfo.unlimited}</p>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.cloakers}</p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">{t.PlanInfo.unlimited}</p>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.products}</p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">{t.PlanInfo.unlimited}</p>
                    </div>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Teams.Features.templates}
                    </p>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.shared}</p>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.leads}</p>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Teams.Features.broadcasting}
                    </p>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Teams.Features.serverWhatsapp}
                    </p>
                    <div className="rounded-full bg-[#B4E7FF] px-4 py-1.5">
                      <p className="font-bold text-[#065BA5] text-sm">BETA</p>
                    </div>
                  </div>

                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.workflow}</p>
                    <div className="rounded-full bg-[#B4E7FF] px-4 py-1.5">
                      <p className="font-bold text-[#065BA5] text-sm">BETA</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enterprise Mensal */}
              <div className="flex flex-col rounded-2xl shadow-md sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
                <div className="flex w-full flex-col gap-8 rounded-2xl bg-white p-8 shadow-md">
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-4">
                      <p className="font-bold font-manrope text-3xl text-black-base">
                        {tEnterprise.enterprise}
                      </p>
                      <p className="w-full max-w-[28ch] font-manrope font-semibold text-black-base/50 text-sm">
                        {tEnterprise.enterpriseDescription}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-4 md:gap-[31px]">
                    <div className="flex flex-col">
                      <div className="flex items-end gap-1">
                        <p className="font-semibold text-3xl text-black-base/70 md:text-[22px]">
                          {tEnterprise.personalized}
                        </p>
                      </div>
                    </div>
                  </div>

                  <Button
                    size="large"
                    variant="ghost"
                    onClick={() => {
                      // Para plano Enterprise, manter navegação interna para suporte
                      void navigate({ to: '/import/project/plans' })
                    }}
                  >
                    {tEnterprise.support}
                  </Button>
                </div>

                <div className="flex flex-col gap-4 px-8 py-12">
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.project}</p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">{t.PlanInfo.unlimited}</p>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.funnels}</p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">{t.PlanInfo.unlimited}</p>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.pages}</p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">{t.PlanInfo.unlimited}</p>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.cloakers}</p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">{t.PlanInfo.unlimited}</p>
                    </div>
                  </div>
                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.products}</p>
                    <div className="rounded-full bg-[#DDFC68] px-3 py-1.5">
                      <p className="font-bold text-black-base text-sm">{t.PlanInfo.unlimited}</p>
                    </div>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Teams.Features.templates}
                    </p>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.shared}</p>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.leads}</p>
                  </div>
                  <div className="flex flex-row">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Teams.Features.broadcasting}
                    </p>
                  </div>

                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">
                      {t.PlanInfo.Teams.Features.serverWhatsapp}
                    </p>
                    <div className="rounded-full bg-[#B4E7FF] px-4 py-1.5">
                      <p className="font-bold text-[#065BA5] text-sm">BETA</p>
                    </div>
                  </div>

                  <div className="flex flex-row items-center gap-1">
                    <p className="flex font-medium text-sm">{t.PlanInfo.Teams.Features.workflow}</p>
                    <div className="rounded-full bg-[#B4E7FF] px-4 py-1.5">
                      <p className="font-bold text-[#065BA5] text-sm">BETA</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer className="justify-center sm:mt-0" />
    </div>
  )
}
