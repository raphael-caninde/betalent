'use client'

import { base64DecodeUrl, base64EncodeUrl } from '@bilhon/safe-url'
import { Button } from '@clickmax/ui'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { cn } from '@/utils/classnames'
import { formatNumber } from '@/utils/formatNumber'
import { useTranslations } from 'next-intl'

export default function Card ({ plans }) {
  const t = useTranslations('Plans.Card')

  const query = useSearchParams()
  const [queryParamsObj, setQueryParamsObj] = useState({})
  const {
    checkout: {
      plans: { data },
    },
  } = useSnapshot(globalStore)
  const router = useRouter()
  useEffect(() => {
    try {
      setQueryParamsObj(base64DecodeUrl(query.get('j')))
    } catch (error) {
      setQueryParamsObj({})
    }
  }, [query])

  const cardParamsObj = Object.assign(queryParamsObj, {
    planId: plans?.id,
    type: plans?.level,
    duration: plans?.duration,
  })

  const createUrlPlans = () => {
    router.push(`/plans/checkout?j=${base64EncodeUrl(cardParamsObj)}`)
  }

  const isBasic = plans?.level === 'basic'
  const isAdvanced = plans?.level === 'advanced'

  return (
    <div
      className={cn('w-full max-w-[369px] flex flex-col items-start text-left rounded-2xl bg-white pt-[35px] pb-[57px] px-[34px]', isAdvanced && 'shadow-plans')}
    >

      <div className="w-full flex justify-between items-end">
        <h3 className={cn('text-[32px] font-semibold leading-none', isAdvanced ? 'text-[#1B0570]' : 'text-[#707984]')}>{plans?.name}</h3>
        {data?.id === plans?.id && !data?.expired && (<span className="flex items-center h-[28px] px-4 bg-[#E8EBF1] text-[#1D0092] text-[11px] font-bold rounded-full leading-none">{t('plan')}</span>)}
        {data?.id === plans?.id && data?.expired && (<span className="flex items-center h-[28px] px-4 bg-[#A81914] text-white text-[11px] font-bold rounded-full leading-none">{t('expired')}</span>)}
      </div>

      {isBasic
        ? (
        <p className="text-[13px] font-semibold text-[#717984] leading-[15.6px] mt-[30px] pb-[26px]">
          {t('startDescription')}
        </p>
          )
        : (

        <p className="text-[13px] font-semibold text-[#717984] leading-[15.6px] mt-[30px] pb-[26px]">
          {t('proDescription')}
        </p>
          )}

      <span className="w-full h-[1px] block bg-[#D7DDE6]"></span>

      <div className='py-[18px]'>
        {plans?.duration === 365 && <p className="text-base text-[#7A8696] leading-[19px] line-through">de {formatNumber(plans?.monthlyPrice * 1.3)} {t('per')}</p>}
        <p className={cn('text-[40px] font-semibold leading-[48px]', isAdvanced ? 'text-[#1B0570]' : 'text-[#707984]')}>{formatNumber(plans?.monthlyPrice)}</p>
        <p className="text-[13px] text-[#7A8696] leading-[15px]">{t('monthly')}</p>
      </div>

      <span className="w-full h-[1px] block bg-[#D7DDE6]"></span>

      <Button
        onClick={createUrlPlans}
        className={cn('btn', isAdvanced ? 'btn-plan' : 'btn-plan-outlined')}
        disabled={isBasic && data?.level === 'advanced'}
      >
        {data?.expired
          ? t('subscription')
          : data?.id === plans.id
            ? data?.duration === 365
              ? t('12Months')
              : t('6Months')
            : t('trade')}
      </Button>

      <ul className={cn('flex flex-col gap-2 md:gap-3', isAdvanced ? 'text-[#363940]' : 'text-[#707984]')}>
        <li className="flex justify-between items-center">
          <p className="text-base font-semibold leading-[19.2px] -tracking-[2%] ">
            {plans?.itens?.devices} {isBasic ? t('user') : t('users')}
          </p>
        </li>

        <li className="flex justify-between items-center">
          <p className="text-base font-semibold leading-[19.2px] -tracking-[2%]">
            {plans?.itens?.projects} {t('projects')}
          </p>
        </li>
        <li className="flex justify-between items-center">
          <p className="text-base font-semibold leading-[19.2px] -tracking-[2%]">
            {t('funnels')}
          </p>
        </li>
        <li className="flex justify-between items-center">
          <p className="text-base font-semibold leading-[19.2px] -tracking-[2%]">
            {plans?.itens?.domains} {t('domains')}
          </p>
        </li>
        <li className="flex justify-between items-center">
          <p className="text-base font-semibold leading-[19.2px] -tracking-[2%] relative">
            {plans?.itens?.gateways} {t('gateways')}
            <span
              className="bg-gray-200 text-primary-800 absolute -right-20 rounded-full px-2 py-1 text-[9px] font-medium tracking-[8%] leading-[10.8px]">{t('brief')}</span>
          </p>
        </li>

        <li className="flex justify-between items-center">
          <p className="text-base font-semibold leading-[19.2px] -tracking-[2%]">
            {plans?.itens?.hosting} {t('hosting')}
          </p>
        </li>
        <li className="flex justify-between items-center">
          <p className="text-base font-semibold leading-[19.2px] -tracking-[2%]">
            {plans?.itens?.pages} {t('pages')}
          </p>
        </li>
        <li className="flex justify-between items-center">
          <p className="text-base font-semibold leading-[19.2px] -tracking-[2%]">
            {plans?.itens?.leads.toLocaleString('pt-BR')} leads
          </p>
        </li>
        <li className="flex justify-between items-center">
          <p className="text-base font-semibold leading-[19.2px] -tracking-[2%]">
            {plans?.itens?.webhooks} webhook
          </p>
        </li>
        <li className="flex justify-between items-center">
          <p className="text-base font-semibold leading-[19.2px] -tracking-[2%]">
            {isBasic ? t('startCloakers') : t('proCloakers')}
          </p>
        </li>
      </ul>
    </div>
  )
}
