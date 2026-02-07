'use client'

import { useFormContext } from 'react-hook-form'

import { Label } from '@clickmax/ui'

import { Select, URLInput } from '@/components/atoms'

import { DescriptionContainer } from '@/components/molecules/DescriptionContainer'
import { useTranslations } from 'next-intl'

export const AreaMemberUrl = () => {
  const { setValue, clearErrors, watch } = useFormContext()
  const t = useTranslations('AreaMemberUrl')

  const { domain, url } = watch()

  return (
      <div className="bg-[#fff] p-8 flex flex-row rounded-2xl">
        <DescriptionContainer
          title={t('AreaMemberUrl')}
          description={t('Description')}
        />
        <div className="flex flex-col  w-full gap-8">
          <div className="flex flex-col gap-4">
            <Label htmlFor="name" className="font-medium">
              {t('Domain')}
            </Label>
            <Select
              items={[
                { name: 'clickmax.io', value: 'clickmax.io' },
              ]}
              value={domain}
              onChange={(value) => {
                if (!value) return
                setValue('domain', value)
                clearErrors('domain')
              }}
              className="rounded-full px-5"
            />
          </div>
          <div className="flex flex-col">
            <div className="flex flex-col w-full mt-4">
              <div className="w-full mb-4">
                <p>{t('AreaMemberUrl')}</p>
              </div>
              <URLInput
                className="rounded-r-full shadow-none text-[#7A8696] border-[#B7C2D2] text-sm font-medium"
                placeholder={''}
                leftItem={
                  <p className="w-[126px] text-sm text-[#7A8696] font-semibold flex items-center border rounded-l-full border-[#EEF0F7] focus:border-[#EEF0F7] ring-details-outline justify-center py-4 px-6 bg-[#EEF0F7]">
                   {domain}/
                  </p>
                }
                id="url-video"
                value={url}
                onChange={(e) => {
                  setValue('url', e.target.value)
                }}
              />
            </div>
          </div>
        </div>
      </div>
  )
}
