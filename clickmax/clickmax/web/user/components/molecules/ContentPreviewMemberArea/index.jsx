'use client'

import { useFormContext } from 'react-hook-form'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { Icons } from '@/components/atoms'

export const ContentPreviewMemberArea = () => {
  const t = useTranslations('CourseStep')

  const { watch } = useFormContext()

  const { logo } = watch()

  const [preview, setPreview] = useState(null)

  useEffect(() => {
    const file = logo[0]

    if (file) {
      const reader = new FileReader()

      reader.onload = (e) => {
        setPreview(e.target.result)
      }

      reader.readAsDataURL(file)
    } else {
      setPreview(null)
    }
  }, [logo])

  return (
      <div className="flex flex-col px-5 items-start py-12">
        <div className="flex flex-col gap-4">
          {preview ? <Image src={preview} width={184} height={83} /> : <h2 className="text-[#FFF] text-6xl font-medium">{t('yourLogoHere')}</h2>}
          <div className='w-[278px]'>
            <h6 className="text-[#FFF] text-[8px] font-medium">
              {t('description')}
            </h6>
          </div>
          <div className="flex flex-row justify-start items-center bg-white px-1 py-[6px] rounded w-[212px] gap-[2px]">
            <Icons.PlayIcon />
            <div className="flex flex-col items-start">
              <h5 className="text-[#1C2024] text-[8px] font-bold mb-1">
                {t('startHere')}
              </h5>
              <div className="border-2 border-[#C3C3CF] w-[68px]" />
            </div>
          </div>
        </div>
      </div>
  )
}
