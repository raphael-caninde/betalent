'use client'

import { RadioGroup } from '@/components/molecules'
import { globalStore } from '@/store'
import { cn } from '@/utils/classnames'
import { Button, Icons, SectionBox } from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import { Fragment, useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'

export default function PlansPage () {
  const t = useTranslations('Plans')

  const format = useFormatter()
  const [viewPlans, setViewPlans] = useState(false)

  const {
    user: { access }
  } = useSnapshot(globalStore)

  const [selectedPlan, setSelectedPlan] = useState(access?.features?.plan_recurrence)

  useEffect(() => {
    if (access?.features) {
      setSelectedPlan(access?.features?.plan_recurrence)
    }
  }, [access])

  const plansTypes = [
    {
      id: 1,
      title: <Fragment className='text-sm font-semibold text-black-base'>{t('monthly')}</Fragment>,
    },
    {
      id: 3,
      title: <Fragment className='text-sm font-semibold text-black-base'>{t('quarterly')} <span className='text-xs font-medium text-gray-500 pl-1'>{t('upTo')} 10%</span></Fragment>,
    },
    {
      id: 6,
      title: <Fragment className='text-sm font-semibold text-black-base'>{t('semiannual')} <span className='text-xs font-medium text-gray-500 pl-1'>{t('upTo')} 20%</span></Fragment>,
    },
    {
      id: 12,
      title: <Fragment className='text-sm font-semibold text-black-base'>{t('yearly')} <span className='text-xs font-medium text-gray-500 pl-1'>{t('upTo')} 30%</span></Fragment>,
    },
  ]

  const plansInfo = [
    {
      id: 1,
      type: 'personal',
      title: t('PlanInfo.Personal.personal'),
      description: t('PlanInfo.Personal.personalDescription'),
      hash: {
        1: 'cx-personal',
        3: 'cx-personal-trimestral',
        6: 'cx-personal-semestral',
        12: 'cx-personal-anual',
      },
      price: {
        1: {
          price: 19700,
          recurrence: 1
        },
        3: {
          price: 18603,
          recurrence: 3
        },
        6: {
          price: 17252,
          recurrence: 6
        },
        12: {
          price: 16470,
          recurrence: 12
        },
      },
      features: [
        t('PlanInfo.Personal.collaborator'),
        t('PlanInfo.Personal.projectsCreated'),
        t('PlanInfo.Personal.funnels'),
        t('PlanInfo.Personal.domains'),
        t('PlanInfo.Personal.pageHosting'),
        t('PlanInfo.Personal.pages'),
        t('PlanInfo.Personal.leads'),
        t('PlanInfo.Personal.webhooks'),
        t('PlanInfo.Personal.filters'),
      ],
      detailsFeatures: {
        payments: {
          monthly: 19700,
          quarterly: 18603,
          semiannual: 17252,
          yearly: 16470,
        },
        tools: {
          users: 1,
          projects: 2,
          funnels: t('PlanInfo.Personal.unlimited'),
          domains: 2,
          gateways: 1,
          pageHosting: 2,
          pages: 20,
          leads: '5.000',
          webhooks: 1,
          cloakers: t('PlanInfo.Personal.basicFilters'),
        },
        metrics: {
          dashboard: true,
          contacts: true,
          integrations: true,
          analytics: true,
          funnelImport: false,
          funnelSharing: false,
          advancedReporting: false,
          emails: false,
          whatsapp: false,
          builders: true,
        },
        extra: {
          support: true,
          templatesFunnels: t('PlanInfo.Personal.basics'),
          templatesPages: t('PlanInfo.Personal.basics'),
        }
      }
    },
    {
      id: 2,
      type: 'teams',
      title: t('PlanInfo.Teams.teams'),
      description: t('PlanInfo.Teams.teamsDescription'),
      hash: {
        1: 'cx-teams',
        3: 'cx-teams-trimestral',
        6: 'cx-teams-semestral',
        12: 'cx-teams-anual',
      },
      price: {
        1: {
          price: 49700,
          recurrence: 1
        },
        3: {
          price: 47197,
          recurrence: 3
        },
        6: {
          price: 43766,
          recurrence: 6
        },
        12: {
          price: 41670,
          recurrence: 12
        },
      },
      features: [
        t('PlanInfo.Teams.collaborator'),
        t('PlanInfo.Teams.projectsCreated'),
        t('PlanInfo.Teams.funnels'),
        t('PlanInfo.Teams.domains'),
        t('PlanInfo.Teams.pageHosting'),
        t('PlanInfo.Teams.pages'),
        t('PlanInfo.Teams.leads'),
        t('PlanInfo.Teams.webhooks'),
        t('PlanInfo.Teams.filters'),
      ],
      detailsFeatures: {
        payments: {
          monthly: 49700,
          quarterly: 47197,
          semiannual: 43766,
          yearly: 41670,
        },
        tools: {
          users: 3,
          projects: 5,
          funnels: t('PlanInfo.Teams.unlimited'),
          domains: 20,
          gateways: 5,
          pageHosting: 50,
          pages: 100,
          leads: '10.000',
          webhooks: 5,
          cloakers: t('PlanInfo.Teams.basicFilters'),
        },
        metrics: {
          dashboard: true,
          contacts: true,
          integrations: true,
          analytics: true,
          funnelImport: true,
          funnelSharing: true,
          advancedReporting: true,
          emails: true,
          whatsapp: true,
          builders: true,
        },
        extra: {
          support: true,
          templatesFunnels: t('PlanInfo.Teams.premium'),
          templatesPages: t('PlanInfo.Teams.premium'),
        }
      }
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
          <div>
            <div>
              <RadioGroup
                value={selectedPlan}
                itens={plansTypes}
                className='w-full justify-between flex items-center'
                onChange={value => setSelectedPlan(value)}
                itemsClass='max-w-max items-center'
              />
            </div>
            <div className='w-full flex justify-between'>
              {
                plansInfo.map(plan => (
                  <div key={plan.id} className={cn('w-full max-w-[380px] rounded-2xl py-12 px-10 border border-gray-200', plan.type === 'teams' && 'bg-[#F8F9FA]')}>
                    <div className='flex flex-col gap-6'>
                      <p className='text-[32px] font-semibold text-black-base leading-none'>{plan.title}</p>
                      <p className='text-sm font-medium text-gray-600'>{plan.description}</p>
                      <hr />
                      <p className='text-[42px] font-semibold text-black-base leading-none'>{format.number(plan.price[selectedPlan]?.price / 100 || 0, {
                        style: 'currency',
                        currency: 'BRL',
                      })} <span className='text-base font-bold text-gray-500'>{t('month')}</span></p>
                      <hr />
                      <div className='flex flex-col gap-6'>
                        {
                          plan.features.map(feature => (
                            <p key={feature} className='text-sm font-semibold text-gray-600'>{feature}</p>
                          ))
                        }
                      </div>
                      {
                        (plan.type === access?.features?.plan_type && plan.price[selectedPlan]?.recurrence === access?.features?.plan_recurrence)
                          ? (
                            <Button disabled className='min-w-full'>{t('yourPlan')}</Button>
                            )
                          : (
                            <a href={`${process.env.NEXT_PUBLIC_CLICKMAX_PAYMENTS_URL}/${plan.hash[selectedPlan]}`} target='_blank' rel="noreferrer">
                              <Button className='min-w-full'>Upgrade</Button>
                            </a>
                            )
                      }
                    </div>
                  </div>
                ))
              }
            </div>
            <a href='#view' onClick={() => setViewPlans(!viewPlans)} className='text-center mt-10 text-sm font-semibold text-primary-500 cursor-pointer block'>{viewPlans ? t('hidePlans') : t('comparePlans')}</a>
          </div>
        </div>
      </SectionBox.Assembled>
      {
        viewPlans && (
        <div id='view' className='w-full flex bg-white p-6'>
          <div className='w-full flex flex-col gap-x-4'>
            <div>
              <p className='text-lg font-semibold text-black-base pt-[60px] pb-4'>{t('Info.payment')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4'>{t('Info.monthly')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4'>{t('Info.quarterly')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4'>{t('Info.semiannual')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4'>{t('Info.yearly')}</p>
            </div>

            <div>
              <p className='text-lg font-semibold text-black-base pt-[32px] pb-4'>{t('Info.tools')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[53px]'>{t('Info.users')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[53px]'>{t('Info.projects')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[53px]'>{t('Info.funnels')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[53px]'>{t('Info.domains')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[53px]'>{t('Info.gateway')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[53px]'>{t('Info.pageHosting')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[53px]'>{t('Info.pages')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[53px]'>{t('Info.leads')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[53px]'>{t('Info.webhooks')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[53px]'>{t('Info.cloakers')}</p>
            </div>

            <div>
              <p className='text-lg font-semibold text-black-base pt-[25px] pb-4'>{t('Info.metrics')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[57px]'>{t('Info.dashboard')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[57px]'>{t('Info.leadCapture')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[57px]'>{t('Info.integrations')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[57px]'>{t('Info.analytics')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[57px]'>{t('Info.funnelImport')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[57px]'>{t('Info.funnelSharing')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[57px]'>{t('Info.advancedReporting')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[57px]'>{t('Info.emails')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[57px]'>{t('Info.whatsapp')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[57px]'>{t('Info.builds')}</p>
            </div>
            <div>
              <p className='text-lg font-semibold text-black-base pt-[28px] pb-4'>{t('Info.extra')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4 min-h-[57px]'>{t('Info.support')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4'>{t('Info.templatesFunnels')}</p>
              <p className='text-sm font-semibold text-gray-500 py-4'>{t('Info.templatesPages')}</p>
            </div>
          </div>
          <div className='w-full min-w-[784px] flex gap-x-4 gap-y-12'>
            {
              plansInfo.map(plan => (
                <div key={plan} className='w-full flex flex-col gap-[70px]'>
                  <p className='text-2xl font-semibold text-black-base text-center capitalize'>{plan.title}</p>

                  <div key={plan.id} className='flex flex-col border border-gray-200 rounded-2xl'>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200'>{plan.detailsFeatures.payments.monthly} / mês*</p>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200'>{plan.detailsFeatures.payments.quarterly} / mês*</p>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base'>{plan.detailsFeatures.payments.semiannual} / mês*</p>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base border-t border-b-gray-200'>{plan.detailsFeatures.payments.yearly} / mês*</p>
                  </div>

                  <div key={plan.id} className='flex flex-col border border-gray-200 rounded-2xl'>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200'>{plan.detailsFeatures.tools.users}</p>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200'>{plan.detailsFeatures.tools.projects}</p>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200'>{plan.detailsFeatures.tools.funnels}</p>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200'>{plan.detailsFeatures.tools.domains}</p>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200'>{plan.detailsFeatures.tools.gateways}</p>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200'>{plan.detailsFeatures.tools.pageHosting} Gb</p>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200'>{plan.detailsFeatures.tools.pages}</p>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200'>{plan.detailsFeatures.tools.leads}</p>
                    <p className='text-center p-4 w-full text-sm font-semibold text-black-base'>{plan.detailsFeatures.tools.webhooks}</p>
                    <p className={cn('text-center p-4 w-full text-sm font-semibold text-black-base border-t border-b-gray-200', plan.type === 'teams' && 'text-primary-800')}>{plan.detailsFeatures.tools.cloakers}</p>
                  </div>
                  <div key={plan.id} className='flex flex-col items-center justify-center border border-gray-200 rounded-2xl'>
                    <p className='p-4 w-full border-b border-b-gray-200 min-h-[57px] flex items-center justify-center'>{plan.detailsFeatures.metrics.dashboard ? <Icons.CheckCircle height={18} width={18} className='fill-[#3A9020]' /> : <Icons.CloseCircle className='fill-[#CC2C26]' />}</p>
                    <p className='p-4 w-full border-b border-b-gray-200 min-h-[57px] flex items-center justify-center'>{plan.detailsFeatures.metrics.contacts ? <Icons.CheckCircle height={18} width={18} className='fill-[#3A9020]' /> : <Icons.CloseCircle className='fill-[#CC2C26]' />}</p>
                    <p className='p-4 w-full border-b border-b-gray-200 min-h-[57px] flex items-center justify-center'>{plan.detailsFeatures.metrics.integrations ? <Icons.CheckCircle height={18} width={18} className='fill-[#3A9020]' /> : <Icons.CloseCircle className='fill-[#CC2C26]' />}</p>
                    <p className='p-4 w-full border-b border-b-gray-200 min-h-[57px] flex items-center justify-center'>{plan.detailsFeatures.metrics.analytics ? <Icons.CheckCircle height={18} width={18} className='fill-[#3A9020]' /> : <Icons.CloseCircle className='fill-[#CC2C26]' />}</p>
                    <p className='p-4 w-full border-b border-b-gray-200 min-h-[57px] flex items-center justify-center'>{plan.detailsFeatures.metrics.funnelImport ? <Icons.CheckCircle height={18} width={18} className='fill-[#3A9020]' /> : <Icons.CloseCircle className='fill-[#CC2C26]' />}</p>
                    <p className='p-4 w-full border-b border-b-gray-200 min-h-[57px] flex items-center justify-center'>{plan.detailsFeatures.metrics.funnelSharing ? <Icons.CheckCircle height={18} width={18} className='fill-[#3A9020]' /> : <Icons.CloseCircle className='fill-[#CC2C26]' />}</p>
                    <p className='p-4 w-full border-b border-b-gray-200 min-h-[57px] flex items-center justify-center'>{plan.detailsFeatures.metrics.advancedReporting ? <Icons.CheckCircle height={18} width={18} className='fill-[#3A9020]' /> : <Icons.CloseCircle className='fill-[#CC2C26]' />}</p>
                    <p className='p-4 w-full border-b border-b-gray-200 min-h-[57px] flex items-center justify-center'>{plan.detailsFeatures.metrics.emails ? <Icons.CheckCircle height={18} width={18} className='fill-[#3A9020]' /> : <Icons.CloseCircle className='fill-[#CC2C26]' />}</p>
                    <p className='p-4 w-full min-h-[57px] flex items-center justify-center'>{plan.detailsFeatures.metrics.whatsapp ? <Icons.CheckCircle height={18} width={18} className='fill-[#3A9020]' /> : <Icons.CloseCircle className='fill-[#CC2C26]' />}</p>
                    <p className='p-4 w-full border-t border-b-gray-200 min-h-[57px] flex items-center justify-center'>{plan.detailsFeatures.metrics.builders ? <Icons.CheckCircle height={18} width={18} className='fill-[#3A9020]' /> : <Icons.CloseCircle className='fill-[#CC2C26]' />}</p>
                  </div>
                  <div key={plan.id} className='flex flex-col items-center justify-center border border-gray-200 rounded-2xl'>
                    <p className='p-4 w-full border-b border-b-gray-200 min-h-[57px] flex items-center justify-center'>{plan.detailsFeatures.extra.support ? <Icons.CheckCircle height={18} width={18} className='fill-[#3A9020]' /> : <Icons.CloseCircle className='fill-[#CC2C26]' />}</p>
                    <p className={cn('text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200', plan.type === 'teams' && 'text-primary-800')}>{plan.detailsFeatures.extra.templatesFunnels}</p>
                    <p className={cn('text-center p-4 w-full text-sm font-semibold text-black-base border-b border-b-gray-200', plan.type === 'teams' && 'text-primary-800')}>{plan.detailsFeatures.extra.templatesPages}</p>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
        )
      }
    </div>
  )
}
