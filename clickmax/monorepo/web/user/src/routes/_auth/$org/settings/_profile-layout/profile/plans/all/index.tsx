import { Button, SectionBox } from '@clickmax/ui'
import { createFileRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/utils/format-currency'

export const Route = createFileRoute('/_auth/$org/settings/_profile-layout/profile/plans/all/')({
  component: Plans,
})

function Plans() {
  const { t: translations } = useTranslation()
  const t = translations('Plans', { returnObjects: true })

  const plansInfo = [
    {
      id: 1,
      type: 'personal',
      title: t.PlanInfo.Personal.title,
      description: t.PlanInfo.Personal.description,
      hash: 'cx-personal-anual',
      price: {
        price: 19700,
        recurrence: 1,
      },
      features: [
        {
          text: t.PlanInfo.Personal.Features.project,
          bold: true,
        },
        {
          text: t.PlanInfo.Personal.Features.funnels,
          tag: t.PlanInfo.unlimited,
        },
        {
          text: t.PlanInfo.Personal.Features.pages,
          tag: t.PlanInfo.unlimited,
        },
        {
          text: t.PlanInfo.Personal.Features.cloakers,
          tag: t.PlanInfo.unlimited,
        },
        {
          text: t.PlanInfo.Personal.Features.products,
          tag: t.PlanInfo.unlimited,
        },
        {
          text: t.PlanInfo.Personal.Features.templates,
        },
        {
          text: t.PlanInfo.Personal.Features.shared,
        },
        {
          text: t.PlanInfo.Personal.Features.leads,
        },
        {
          text: t.PlanInfo.Personal.Features.broadcasting,
        },
      ],
    },
    {
      id: 2,
      type: 'teams',
      title: t.PlanInfo.Teams.title,
      description: t.PlanInfo.Teams.description,
      hash: 'cx-business-anual',
      price: {
        price: 49700,
        recurrence: 1,
      },
      features: [
        {
          text: t.PlanInfo.Teams.Features.project,
          tag: t.PlanInfo.unlimited,
        },
        {
          text: t.PlanInfo.Teams.Features.funnels,
          tag: t.PlanInfo.unlimited,
        },
        {
          text: t.PlanInfo.Teams.Features.pages,
          tag: t.PlanInfo.unlimited,
        },
        {
          text: t.PlanInfo.Teams.Features.cloakers,
          tag: t.PlanInfo.unlimited,
        },
        {
          text: t.PlanInfo.Teams.Features.products,
          tag: t.PlanInfo.unlimited,
        },
        {
          text: t.PlanInfo.Teams.Features.templates,
        },
        {
          text: t.PlanInfo.Teams.Features.shared,
        },
        {
          text: t.PlanInfo.Teams.Features.leads,
        },
        {
          text: t.PlanInfo.Teams.Features.broadcasting,
        },
        {
          text: t.PlanInfo.Teams.Features.serverWhatsapp,
          beta: t.PlanInfo.support,
        },
        {
          text: t.PlanInfo.Teams.Features.workflow,
          beta: t.PlanInfo.support,
        },
      ],
    },
  ]

  return (
    <SectionBox.Assembled title={t.upgrade} subtitle={t.upgradeDescription}>
      <div className="flex w-full justify-between gap-6">
        {plansInfo.map((plan) => {
          return (
            <div
              key={plan.id}
              className={cn(
                'flex w-full max-w-[380px] flex-col justify-between gap-4 rounded-2xl border border-gray-200 px-10 py-12',
                plan.type === 'teams' && 'bg-[#F8F9FA]',
              )}
            >
              <div className="flex flex-col gap-6">
                <p className="font-semibold text-[32px] text-black-base leading-none">
                  {plan.title}
                </p>
                <p className="font-medium text-gray-600 text-sm">{plan.description}</p>
                <hr />
                <p className="font-semibold text-[42px] text-black-base leading-none">
                  {formatCurrency(plan.price.price / 100 || 0)}{' '}
                  <span className="font-bold text-base text-gray-500">{t.month}</span>
                </p>
                <hr />
                <div className="flex flex-col gap-6">
                  {plan.features.map((feature) => (
                    <div className="flex items-center gap-1" key={feature.text}>
                      <span
                        className={cn('font-medium text-gray-600 text-sm', {
                          'font-bold': 'bold' in feature && feature.bold,
                        })}
                      >
                        {feature.text}
                      </span>
                      {feature.tag && (
                        <span className="min-w-fit rounded bg-lime-300 px-2 py-1 text-center font-semibold text-gray-600 text-xs">
                          {feature.tag}
                        </span>
                      )}
                      {'beta' in feature && feature.beta && (
                        <span className="min-w-fit rounded-full bg-[#cbf4ff] px-2 py-1 text-center font-semibold text-[#00afdb] text-xs">
                          {feature.beta}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <a
                href={`${import.meta.env.VITE_PAYMENTS_BASE_URL}/${plan.hash}`}
                target="_blank"
                rel="noreferrer"
              >
                <Button className="min-w-full">{t.PlanInfo.sign}</Button>
              </a>
            </div>
          )
        })}
      </div>
    </SectionBox.Assembled>
  )
}
