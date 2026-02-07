import { Button } from '@clickmax/ui'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'

type PlanId = 'free' | 'personal' | 'business' | 'enterprise'

const links: Record<'monthly' | 'annual', Record<PlanId, string>> = {
  monthly: {
    free: '',
    personal: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-personal-monthly`,
    business: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-business-monthly`,
    enterprise:
      'https://docs.google.com/forms/d/13cnQpwchZ3qFP1smYljKurGgk5fjM9B-e9USYs9X34U/preview',
  },
  annual: {
    free: '',
    personal: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-personal-anual`,
    business: `${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-business-anual`,
    enterprise:
      'https://docs.google.com/forms/d/13cnQpwchZ3qFP1smYljKurGgk5fjM9B-e9USYs9X34U/preview',
  },
}

export default function PlansList() {
  const { t: translations } = useTranslation()

  const t = translations('Profile.Plans.PlansList', { returnObjects: true })

  const { data: profile } = useUserQuery()

  const [planType, setPlanType] = useState<'monthly' | 'annual'>('annual')

  const plans: {
    id: PlanId
    name: string
    description: string
    features: (string | { text: string; badge: { label: string; type: 'default' | 'info' } })[]
    isCurrent?: boolean
    actionLabel: string
    disabled?: boolean
  }[] = [
    {
      id: 'free',
      name: t.free,
      description: t.freeDescription,
      features: [t.features.project, t.features.funnel, t.features.page, t.features.product],
      isCurrent: true,
      actionLabel: t.actualPlan,
      disabled: true,
    },
    {
      id: 'personal',
      name: t.personal,
      description: t.personalDescription,
      features: [
        t.features.project,
        { text: t.features.funnels, badge: { label: t.features.unlimited, type: 'default' } },
        { text: t.features.pages, badge: { label: t.features.unlimited, type: 'default' } },
        {
          text: t.features.cloakers,
          badge: { label: t.features.unlimited, type: 'default' },
        },
        { text: t.features.products, badge: { label: t.features.unlimited, type: 'default' } },
        t.features.templates,
        t.features.shared,
        `${t.features.leadsBefore} 5.000 ${t.features.leadsAfter}`,
        t.features.emails,
      ],
      actionLabel: t.upgrade,
    },
    {
      id: 'business',
      name: t.business,
      description: t.businessDescription,
      features: [
        { text: t.features.projects, badge: { label: t.features.unlimited, type: 'default' } },
        { text: t.features.funnels, badge: { label: t.features.unlimited, type: 'default' } },
        { text: t.features.pages, badge: { label: t.features.unlimited, type: 'default' } },
        {
          text: t.features.cloakers,
          badge: { label: t.features.unlimited, type: 'default' },
        },
        { text: t.features.products, badge: { label: t.features.unlimited, type: 'default' } },
        t.features.templates,
        t.features.shared,
        `${t.features.leadsBefore} 15.000 ${t.features.leadsAfter}`,
        t.features.emails,
        {
          text: t.features.whatsapp,
          badge: { label: t.features.beta, type: 'info' },
        },
        {
          text: t.features.workflow,
          badge: { label: t.features.beta, type: 'info' },
        },
      ],
      actionLabel: t.upgrade,
    },
    {
      id: 'enterprise',
      name: t.enterprise,
      description: t.enterpriseDescription,
      features: [
        { text: t.features.projects, badge: { label: t.features.unlimited, type: 'default' } },
        { text: t.features.funnels, badge: { label: t.features.unlimited, type: 'default' } },
        { text: t.features.pages, badge: { label: t.features.unlimited, type: 'default' } },
        {
          text: t.features.cloakers,
          badge: { label: t.features.unlimited, type: 'default' },
        },
        { text: t.features.products, badge: { label: t.features.unlimited, type: 'default' } },
        t.features.templates,
        t.features.shared,
        `${t.features.leadsBefore} 15.000 ${t.features.leadsAfter}`,
        t.features.emails,
        {
          text: t.features.whatsapp,
          badge: { label: t.features.beta, type: 'info' },
        },
        {
          text: t.features.workflow,
          badge: { label: t.features.beta, type: 'info' },
        },
      ],
      actionLabel: t.support,
    },
  ]

  const prices: Record<'monthly' | 'annual', Record<PlanId, string>> = {
    monthly: {
      free: 'R$0',
      personal: 'R$297',
      business: 'R$597',
      enterprise: t.personalized,
    },
    annual: {
      free: 'R$0',
      personal: 'R$197',
      business: 'R$497',
      enterprise: t.personalized,
    },
  }

  return (
    <div className="cm-box flex w-full flex-col gap-11 shadow-box-shadow">
      <div className="flex max-w-[450px] flex-col gap-6">
        <p className="cm-box-title font-bold">{t.title}</p>
        <p className="cm-box-item-subtitle">{t.description}</p>
      </div>

      <div className="m-auto flex w-full max-w-[576px] justify-between rounded-full bg-[#EFEFF0] p-2">
        <button
          type="button"
          onClick={() => setPlanType('monthly')}
          className={cn(
            'flex w-full items-center justify-center rounded-full py-2 font-medium text-gray-500 text-sm',
            planType === 'monthly' && 'bg-[#313335] text-white',
          )}
        >
          {t.monthly}
        </button>
        <button
          type="button"
          onClick={() => setPlanType('annual')}
          className={cn(
            'flex w-full items-center justify-end gap-8 rounded-full p-1 font-medium text-gray-500 text-sm',
            planType === 'annual' && 'bg-[#3A3D41] text-white',
          )}
        >
          {t.annual}
          <span
            className={cn(
              'flex items-center justify-center rounded-full bg-white/15 px-4 py-2 font-medium text-[#DDFC68] text-sm',
              planType === 'monthly' && 'bg-[#DDFC68] text-[#313335]',
            )}
          >
            {t.save}
          </span>
        </button>
      </div>

      <div className="mx-auto mt-16 grid w-full max-w-[1440px] grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
        {plans.map((plan) => {
          const price = prices[planType][plan.id]
          const link = `${links[planType][plan.id]}?defaultEmail=${profile?.profile.email}`

          return (
            <div
              key={plan.id}
              className={cn(
                'custom-gradient-bg relative flex w-full flex-col rounded-2xl border p-0.5',
                plan.isCurrent && 'rounded-t-none border-t-0',
              )}
            >
              {plan.isCurrent && (
                <span className="-left-[1px] absolute right-0 bottom-full flex w-[calc(100%_+_2px)] items-center justify-center rounded-t-3xl border border-b-0 bg-[#E1F6FF] px-10 py-6 text-center font-bold font-plus-jakarta-sans text-[#065BA5] text-lg">
                  {t.actualPlan}
                </span>
              )}
              <div
                className={cn(
                  'flex w-full flex-col gap-4 rounded-3xl rounded-t-2xl bg-[#FAFAFA] px-4 py-5',
                  plan.isCurrent && 'rounded-t-none',
                )}
              >
                <h4 className="font-bold font-plus-jakarta-sans text-2xl text-[#1F2123]">
                  {plan.name}
                </h4>
                <p className="font-medium text-[#989EA4] text-sm">{plan.description}</p>
                {plan.name === 'Enterprise' ? (
                  <p className="pt-4 pb-11 font-normal font-plus-jakarta-sans text-2xl text-[#565C61] leading-none">
                    {t.personalized}
                  </p>
                ) : (
                  <div className="flex items-end pt-4 pb-11">
                    <p className="font-normal font-plus-jakarta-sans text-5xl text-[#565C61] leading-none">
                      {price}
                    </p>
                    <p className="font-inter font-medium text-[#989EA4] text-base">
                      {plan.id === 'free' ? t.timeIlimit : t.timeMonth}
                    </p>
                  </div>
                )}
                {plan.id === 'free' ? (
                  <Button
                    size="small"
                    disabled={plan.disabled}
                    variant={plan.name === 'Enterprise' ? 'ghost' : 'solid'}
                    className="flex min-w-full items-center gap-4"
                  >
                    <p className="mx-auto flex-1 text-center font-inter font-medium text-sm">
                      {plan.actionLabel}
                    </p>
                  </Button>
                ) : (
                  <Button
                    size="small"
                    asChild
                    disabled={plan.disabled}
                    variant={plan.name === 'Enterprise' ? 'ghost' : 'solid'}
                  >
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-w-full items-center gap-4"
                    >
                      <p className="mx-auto flex-1 text-center font-inter font-medium text-sm">
                        {plan.actionLabel}
                      </p>
                    </a>
                  </Button>
                )}
              </div>

              <ul className="flex flex-col items-start gap-6 px-4 py-10 font-inter font-medium text-[#565C61] text-base">
                {plan.features.map((item, index) =>
                  typeof item === 'string' ? (
                    <li key={index}>{item}</li>
                  ) : (
                    <li key={index} className="flex items-center gap-2">
                      {item.text}
                      {typeof item.badge === 'object' && (
                        <span
                          className={`rounded-full px-3 py-1 font-bold text-xs ${
                            item.badge.type === 'info'
                              ? 'bg-[#D1EAFF] text-[#0B4F6C]'
                              : 'bg-[#DDFC68] text-[#1F2123]'
                          }`}
                        >
                          {item.badge.label}
                        </span>
                      )}
                    </li>
                  ),
                )}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}
