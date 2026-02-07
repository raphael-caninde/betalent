'use client'

import { PreviewCardContentCourse } from '../PreviewCardContentCourse/index'
import { PreviewCardContentTrailerCourse } from '../PreviewCardContentTrailerCourse'
import { useFormContext } from 'react-hook-form'
import { Icons } from '@/components/atoms'
import ShadowBar from './shadow-bar.png'
import { useTranslations } from 'next-intl'

import Image from 'next/image'

export const CoursePreviewPage = () => {
  const { watch } = useFormContext()
  const { step } = watch()
  const t = useTranslations('PreviewMemberArea')
  const isTrailerCard = step === 3

  return (
    <div className="flex flex-col">
      <div className="flex flex-row justify-between">
        <h5 className="text-[#61666d] text-[14px] font-medium leading-[120%] tracking-[-0.07px]">{t('Preview')}</h5>
        <div className="flex flex-row items-center">
          <Icons.EyeIcon />
          <h5 className="text-[#1d0092] text-[14px] font-medium leading-[120%] tracking-[-0.07px] ml-1">{t('AccessMembersArea')}</h5>
        </div>
      </div>
      <div className="w-[450px] rounded-[8px] preview-course-shadow mt-[16px]">
        <div className="flex w-full flex-row justify-center items-center gap-[8.567px] bg-[#f1f1f3] p-[8px] rounded-tl-[8.567px] rounded-br-none rounded-tr-[8.567px] rounded-bl-none">
          <div className="flex flex-row gap-2">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="w-[11px] h-[11px] rounded-[86px] bg-[#dde0e3]" />
            ))}
          </div>
          <div className="flex justify-center items-center flex-[1_0_0] rounded-[8.567px] border-[1px] border-[solid] border-[#dde0e3] p-[4px]">
            <h6 className="text-[#7a8696] text-[8.466px] not-italic font-medium leading-[140%]">{t('link')}</h6>
          </div>
        </div>
        <div className="flex flex-col w-[450px] bg-[#FCFCFD]">
          <Image src={ShadowBar} width='100%' height='103.438px' className='mb-4' />
          <div className='flex flex-col gap-4'>
          <hr />
          <div className='flex flex-col px-3'>
            <div className="flex flex-row mb-2">
              <div className="flex flex-row items-center">
                <Icons.HeartIcon />
                <h5 className="text-[#222529] text-[7.5px] not-italic font-medium leading-[9.375px] tracking-[-0.031px] ml-[6px]">{t('MyCourses')}</h5>
              </div>
              <div className="flex flex-row items-center">
                <h5 className="text-[#926bff] text-[4.375px] not-italic font-medium leading-[6.25px] ml-[8px]">{t('SeeAll')}</h5>
                <Icons.ArrowRigth />
              </div>
            </div>

            {isTrailerCard
              ? (
              <PreviewCardContentTrailerCourse />
                )
              : (
              <PreviewCardContentCourse />
                )}
          </div>
          </div>
        </div>
      </div>
    </div>
  )
}
