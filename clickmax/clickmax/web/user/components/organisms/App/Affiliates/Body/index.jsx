'use client'

import { Tooltip } from '@/components/atoms'
import { useCopyToClipboard } from '@/hooks'
import { globalActions, globalStore } from '@/store'
import { extractInitials } from '@/utils/extractInitials'
import { Icons } from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'

export default function Body () {
  const t = useTranslations('Affiliates.Body')
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const formatter = useFormatter()

  const { affiliates } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.affiliates.showAffiliatedProducts()
  }, [])

  const publicEnvPayments = process.env.NEXT_PUBLIC_CLICKMAX_PAYMENTS_URL

  return (
    <div className='w-full cm-box h-auto'>
      <div className='w-full pb-9'>
        <p className='text-[22px] font-semibold text-gray-900'>{t('title')}</p>
      </div>
      <div className='w-full flex flex-col gap-6'>
        {
          affiliates.showAffiliatedProducts.data?.map((item, index) => (
            <div key={item?.id} className='w-full flex gap-6 justify-between items-center border-t border-gray-300 pt-5'>
              <div className='w-full flex gap-6 items-center'>
                <div className="min-w-[60px] h-[60px] flex justify-center items-center rounded-full bg-primary-800">
                  <p className='text-xl font-bold text-white leading-none uppercase'>{extractInitials(item?.productName)}</p>
                </div>
                <p className='text-[18px] font-semibold text-black-base max-w-[490px] truncate'>{item?.productName}</p>
              </div>
              <div className='w-full flex justify-between gap-10'>
                <div className='flex flex-col gap-2 min-w-max'>
                  <p className='text-sm font-semibold text-gray-600'>{t('total')}</p>
                  <p className='text-sm font-semibold text-success-ultra'>{formatter.number(item?.totalSales / 100, {
                    style: 'currency',
                    currency: 'BRL',
                  })}</p>
                </div>
                <span className='min-w-[1px] h-full bg-gray-300'></span>

                <div className='flex flex-col gap-2 min-w-max'>
                  <p className='text-sm font-semibold text-gray-600'>{t('commission')}</p>
                  <p className='text-sm font-semibold text-black-base'>{item?.commission}%</p>
                </div>
                <span className='min-w-[1px] h-full bg-gray-300'></span>

                <div className=' bg-[#F8F9FA] p-6 py-[19px] rounded-full flex justify-between gap-6 items-center'>
                  <a href={`${publicEnvPayments}/${item?.offerHash}?a=${item?.hash}`} target='_blank' className='text-primary-500 max-w-[200px] truncate' rel="noreferrer">{`${publicEnvPayments}/${item?.offerHash}?a=${item?.hash}`}</a>
                  <Tooltip
                    message={t('copyLink')}
                    side="bottom"
                    open={openTooltip[index] || false}
                  >
                    <Icons.Copy width={24} height={24} className="stroke-primary-500 cursor-pointer" onClick={() => handleTooltipCopy(`${publicEnvPayments}/${item?.offerHash}?a=${item?.hash}`, index)} />
                  </Tooltip>

                </div>
              </div>
            </div>
          ))
        }
      </div>

    </div>
  )
}
