'use client'

import Image from 'next/image'
import { StatusCourseFooter } from '../StatusCourseFooter'
import DefaultCourseImageCard from './default-image-course-logo.png'
import { Icons } from '@/components/atoms'
import { useFormContext } from 'react-hook-form'
import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { cn } from '@/utils/classnames'

export const PreviewCardContentCourse = () => {
  const t = useTranslations('CreateCourseMembersArea.CourseInformationStep')

  const { watch } = useFormContext()
  const { courseInformation: { name }, courseAccess: { status, releaseAt }, courseImage: { capa, logo } } = watch()

  const [preview, setPreview] = useState(null)
  const [previewLogo, setPreviewLogo] = useState(null)

  const processFile = (file, setPreviewCallback) => {
    if (file) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreviewCallback(e.target.result)
      }
      reader.readAsDataURL(file)
    } else {
      setPreviewCallback(null)
    }
  }

  useEffect(() => {
    if (logo?.[0]) {
      processFile(logo[0], setPreviewLogo)
    } else {
      setPreviewLogo(null)
    }

    if (capa?.[0]) {
      processFile(capa[0], setPreview)
    } else {
      setPreview(null)
    }
  }, [capa, logo])

  const courseName = name || t('yourCourseHere')

  const isDefaultImage = preview || DefaultCourseImageCard
  const inactiveCourse = status === 'disabled'

  return (
    <div
      className={cn(
        'mb-8 w-[101px] flex flex-col',
        inactiveCourse ? 'opacity-10' : ''
      )}
    >
      <div className="flex flex-col items-center rounded-[8px] w-[101px] h-[133px]">
        <div className="relative">
         <Image src={isDefaultImage} className="rounded-[8px] relative" width={100} height={132} />
          {previewLogo && (
            <div className="absolute inset-0 flex items-center justify-center">
            <Image
              src={previewLogo}
              width={40}
              height={16}
              alt={t('Logo')}
            />
          </div>
          )}
        </div>
        <div className="absolute mt-2 flex flex-col justify-between items-center h-[133px] text-center w-[90px]">
          <div className="mt-5">
           {!previewLogo && <Icons.WalletIcon />}
          </div>
          <div className="flex flex-col justify-between items-center h-1/2 p-[8px]">
            <h4 className="text-[#fff] text-[10.026px] not-italic font-semibold leading-[10.026px] max-w-full break-words whitespace-normal">{courseName}</h4>
            <Icons.Separator />
            <h5 className="mb-[8px] text-[#fff] text-center text-[4.387px] not-italic font-medium leading-[6.267px]">{t('YourName')}</h5>
          </div>
        </div>
      </div>
      <StatusCourseFooter releaseAt={releaseAt} />
    </div>
  )
}
