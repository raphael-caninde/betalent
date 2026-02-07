'use cleint'

import { HeaderPreviewMemberArea } from '../HeaderPreviewMemberArea'
import { ContentPreviewMemberArea } from '../ContentPreviewMemberArea'
import { Icons } from '@/components/atoms'
import DefaultLogo from './default-logo.png'
import Image from 'next/image'
import { useFormContext } from 'react-hook-form'

import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'

export const PreviewMemberArea = () => {
  const { watch } = useFormContext()

  const { background } = watch()

  const [preview, setPreview] = useState(null)

  const t = useTranslations('PreviewMemberArea')

  useEffect(() => {
    const file = background[0]

    if (file) {
      const reader = new FileReader()

      reader.onload = (e) => {
        setPreview(e.target.result)
      }

      reader.readAsDataURL(file)
    } else {
      setPreview(null)
    }
  }, [background])

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-row justify-between mb-4">
        <h5 className="text-[#61666D] text-sm font-medium">{t('Preview')}</h5>
        <div className="flex flex-row items-center">
          <Icons.EyeIcon />
          <h5 className="text-[#1D0092] text-sm font-medium">
           {t('AccessMembersArea')}
          </h5>
        </div>
      </div>
      <div className="flex flex-row w-full justify-center items-center bg-[#f1f1f3] px-6 py-3 gap-4 rounded-t-xl">
        <div className="flex flex-row gap-2 rounded-full">
          {[1, 2, 3].map(item => (
            <div
              key={`dot-${item}`}
              className="w-[16px] h-[16px] rounded-full bg-[#dde0e3]"
            />
          ))}
        </div>
        <div className="flex justify-center items-center flex-1 rounded-lg border-[1px] border-[#dde0e3] p-[10px]">
          <h6 className="text-[#7A8696] text-sm font-medium">
            {t('url')}
          </h6>
        </div>
      </div>

      <div className="flex flex-col w-full" style={{ position: 'relative' }}>
        <Image
          width={681}
          height={278}
          src={preview || DefaultLogo}
          className='w-[681px] h-[278] absolute z-[1]'
        />
        <div
          className="flex flex-col w-full z-[2] absolute"
        >
          <div className={'flex flex-col w-full bg-cover bg-center'}>
            <HeaderPreviewMemberArea />
            <ContentPreviewMemberArea />
          </div>
          <div className="flex flex-col gap-4 bg-[#fff]">
            <hr />
            <div className="flex flex-col px-3">
              <div className="flex flex-row mb-2 items-center gap-3">
                <div className="flex flex-row items-center">
                  <Icons.HeartIcon />
                  <h5 className="text-[#222529] font-medium text-xs">
                  {t('MyCourses')}
                  </h5>
                </div>
                <div className="flex flex-row items-center">
                  <h5 className="text-[#926BFF] font-medium text-[7px]">
                  {t('SeeAll')}
                  </h5>
                  <Icons.ArrowRigth />
                </div>
              </div>
              <div className="h-9 bg-[#7A8696] w-[144px]"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
