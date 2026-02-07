'use client'

import { useFormContext } from 'react-hook-form'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState, useEffect } from 'react'
import { Icons } from '@/components/atoms'

export const HeaderPreviewMemberArea = () => {
  const { watch } = useFormContext()

  const { logo } = watch()

  const [preview, setPreview] = useState(null)
  const t = useTranslations('CourseStep')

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
    <div className="w-full flex flex-row justify-between items-center px-5 py-3">
      <div className="flex flex-row gap-9">
        {preview
          ? <Image src={preview} width={52} height={24} />
          : (
          <h5 className="text-[#FFF] text-sm font-medium">{t('yourLogoHere')}</h5>
            )}
        <div>
          <h6 className="text-[#FFF] text-[8px] font-medium pb-[6px] border-b border-[#fff]">
            {t('menu')}
          </h6>
        </div>
      </div>
      <div className="flex flex-row gap-3">
        <Icons.AlertIcon2 />
        <Icons.UserMemberIcon />
        <Icons.ArrowDownIcon />
      </div>
    </div>
  )
}
