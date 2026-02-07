'use client'

import { useFormatter, useTranslations } from 'next-intl'
import { Button, SectionBox } from '@clickmax/ui'
// import { useSnapshot } from 'valtio'

import { cn } from '@/utils/classnames'
// import { globalStore } from '@/store'

export default function PlansPage () {
  const t = useTranslations('Plans')
  // SECTION COMMENTED FOR LINT APPROVAL, VARIABLES NOT USED
  // const {
  //   user: { access }
  // } = useSnapshot(globalStore)
  const format = useFormatter()

  const plansInfo = [
    {
      id: 1,
      type: 'personal',
      title: t('PlanInfo.Personal.title'),
      description: t('PlanInfo.Personal.description'),
      hash: 'cx-personal-unlimited',
      price: {
        price: 9700,
        recurrence: 1
      },
      features: [
        {
          text: t('PlanInfo.Personal.Features.project'),
          bold: true,
        },
        {
          text: t('PlanInfo.Personal.Features.leads'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Personal.Features.products'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Personal.Features.funnels'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Personal.Features.pages'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Personal.Features.domains'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Personal.Features.cloakers'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Personal.Features.member'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Personal.Features.workflow'),
        },
        {
          text: t('PlanInfo.Personal.Features.broadcasting'),
        },
        {
          text: t('PlanInfo.Personal.Features.templates'),
        },
      ],
    },
    {
      id: 2,
      type: 'teams',
      title: t('PlanInfo.Teams.title'),
      description: t('PlanInfo.Teams.description'),
      hash: 'cx-teams-14d',
      price: {
        price: 49700,
        recurrence: 1
      },
      features: [
        {
          text: t('PlanInfo.Teams.Features.project'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Teams.Features.leads'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Teams.Features.products'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Teams.Features.funnels'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Teams.Features.pages'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Teams.Features.domains'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Teams.Features.cloakers'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Teams.Features.member'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Teams.Features.import-leads'),
          tag: t('PlanInfo.unlimited'),
        },
        {
          text: t('PlanInfo.Teams.Features.workflow'),
        },
        {
          text: t('PlanInfo.Teams.Features.broadcasting'),
        },
        {
          text: t('PlanInfo.Teams.Features.templates'),
        },
        {
          text: t('PlanInfo.Teams.Features.share-funnel'),
        },
        {
          text: t('PlanInfo.Teams.Features.server-whatsapp'),
          tag: t('PlanInfo.support'),
        },
      ],
    },
  ]

  return (
    <div className="flex flex-col gap-12 items-center pt-4">
      <div className="flex flex-col justify-center items-center gap-10 max-w-[878px]">
        <h1 className="text-[40px] font-semibold text-primary-800 text-center leading-[120%]">{t('title1')} <span className="text-black-base">{t('title2')}</span></h1>
        <p className="text-base font-semibold text-black-base">{t('description')}</p>
      </div>
      <SectionBox.Assembled title={t('upgrade')} subtitle={t('upgradeDescription')}>
        <div className='w-full flex flex-col gap-12 min-w-[784px]'>
          <div className='w-full flex justify-between'>
            {
              plansInfo.map((plan) => {
                return (
                  <div key={plan.id} className={cn('w-full max-w-[380px] rounded-2xl py-12 px-10 border border-gray-200', plan.type === 'teams' && 'bg-[#F8F9FA]')}>
                    <div className='flex flex-col gap-6'>
                      <p className='text-[32px] font-semibold text-black-base leading-none'>{plan.title}</p>
                      <p className='text-sm font-medium text-gray-600'>{plan.description}</p>
                      <hr />
                      <p className='text-[42px] font-semibold text-black-base leading-none'>{format.number(plan.price.price / 100 || 0, {
                        style: 'currency',
                        currency: 'BRL',
                      })} <span className='text-base font-bold text-gray-500'>{t('month')}</span></p>
                      <hr />
                      <div className='flex flex-col gap-6'>
                        {
                          plan.features.map(feature => (
                            <div className="flex items-center gap-1" key={feature.text}>
                              <span
                                className={cn(
                                  'text-sm font-medium text-gray-600',
                                  {
                                    'font-bold': feature.bold
                                  })
                                }
                              >{feature.text}</span>
                              {feature.tag && <span className='text-xs font-semibold text-gray-600 bg-lime-300 text-center px-2 py-1 rounded'>{feature.tag}</span>}
                            </div>
                          ))
                        }
                      </div>
                      <a href={`${process.env.NEXT_PUBLIC_CLICKMAX_PAYMENTS_URL}/${plan.hash}`} target='_blank' rel="noreferrer">
                        <Button className='min-w-full'>{t('PlanInfo.sign')}</Button>
                      </a>
                    </div>
                  </div>
                )
              })
            }
          </div>
        </div>
      </SectionBox.Assembled>
    </div>
  )
}
