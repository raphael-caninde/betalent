'use client'

import { affiliatesConfigsActions } from '@/store/ducks/affiliatesConfigs'
import { extractInitials } from '@/utils/extractInitials'
import { Input } from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'

import { useState } from 'react'

export default function ProjectCard ({
  productName,
  productValue,
  comissionValue,
  offerId,
}) {
  const t = useTranslations('AffiliatesSettings.Body')
  const [discountPercentageCommision, setDiscountPercentageCommision] =
    useState(comissionValue || 0)
  const formatter = useFormatter()

  const handleComissionChange = (event) => {
    const newComissionValue = Number(event.target.value.replace('%', ''))
    setDiscountPercentageCommision(newComissionValue)
    affiliatesConfigsActions.updateCommissionValue(offerId, newComissionValue || 0)
  }

  return (
    <div className="container mx-auto pt-10 flex flex-col gap-10">
      <div className="flex items-center justify-between">
        <div className="flex gap-5 items-center">
          <div className="flex items-center gap-[25px]">
            <div className="w-[60px] h-[60px] flex justify-center items-center rounded-full bg-[url('/images/project/bg-name.png')]">
              <p className="text-xl font-bold text-primary-800 leading-none uppercase">
                {extractInitials(productName)}
              </p>
            </div>
            <p className="font-semibold text-lg text-black-base leading-none">
              {productName}
            </p>
          </div>
        </div>

        <div className="ml-4">
          <Input.Pattern
            value={discountPercentageCommision}
            format="###%"
            placeholder="0%"
            onChange={handleComissionChange}
            className="max-w-[109px]"
          />
        </div>
      </div>

      <div className="flex items-center gap-10 w-full">
        <div className="w-full bg-[#F8F9FA] p-6 py-[19px] rounded-md flex gap-6 items-center">
          <div className="w-full flex items-center justify-between">
            <p className="text-sm text-gray-900 font-semibold">
              {t('productValue')}
            </p>
            <p className="text-sm text-gray-900 font-semibold">
              {formatter.number(productValue / 100, {
                style: 'currency',
                currency: 'BRL',
              })}
            </p>
          </div>
          <div className="border-r-2 border-gray-200 h-5" />
          <div className="w-full flex items-center justify-between">
            <p className="text-sm text-gray-900 font-semibold">
              {t('amountToReceive')}
            </p>
            <p className="text-base text-green-900 font-semibold">
              {formatter.number(
                discountPercentageCommision && discountPercentageCommision !== 0
                  ? (productValue / 100) * (discountPercentageCommision / 100)
                  : 0,
                {
                  style: 'currency',
                  currency: 'BRL',
                }
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
