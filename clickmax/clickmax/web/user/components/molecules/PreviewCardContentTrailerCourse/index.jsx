'use client'

import { Button, Icons } from '@/components/atoms'
import { useEffect, useState, useRef } from 'react'
import DefaultPreviewVideo from './default-preview.png'
import { cn } from '@/utils/classnames'
import { useFormContext } from 'react-hook-form'
import Image from 'next/image'
import { useTranslations } from 'next-intl'

export const PreviewCardContentTrailerCourse = () => {
  const { watch } = useFormContext()
  const t = useTranslations('PreviewCardContentTrailerCourse')

  const {
    courseInformation: { description, name },
    courseAccess: { releaseAt },
    courseTrailer: { trailer },
  } = watch()

  const [videoPreview, setVideoPreview] = useState(null)
  const [videoDuration, setVideoDuration] = useState(null)
  const videoRef = useRef(null)
  useEffect(() => {
    if (trailer && trailer[0] instanceof File) {
      const videoUrl = URL.createObjectURL(trailer[0])
      setVideoPreview(videoUrl)
    }
  }, [trailer])

  useEffect(() => {
    if (videoRef.current) {
      const handleMetadataLoaded = () => {
        const durationInSeconds = Math.floor(videoRef.current.duration)
        const minutes = Math.floor(durationInSeconds / 60)
        const seconds = durationInSeconds % 60
        setVideoDuration(`${minutes} min ${seconds} sec`)
      }

      videoRef.current.addEventListener('loadedmetadata', handleMetadataLoaded)
    }
  }, [videoPreview])

  const cardTrailerPreviewClass = 'w-full h-[72px] bg-[#0e1613]'

  const cardTrailerTextClass = 'text-[#222529] text-[5.786px] not-italic font-medium leading-[8.357px] tracking-[-0.013px]'

  return (
    <div className="flex flex-col w-[144px] h-[170px] preview-trailer-shadow mb-[32px]">
      <div className={cn(cardTrailerPreviewClass)}>
        {trailer
          ? (
          <video
            src={videoPreview}
            ref={videoRef}
            width="144px"
            height="72px"
            className={cn(cardTrailerPreviewClass)}
            autoPlay
            muted
          />
            )
          : (
          <Image
            src={DefaultPreviewVideo}
            width="144px"
            height="72px"
            className={cn(cardTrailerPreviewClass)}
          />
            )}
      </div>
      <div className="flex flex-col gap-[6.43px] p-[7.71px]">
        <div className="flex flex-row">
          <Icons.ShoppingIcon />
          <h6 className={cn(cardTrailerTextClass)}>{t('Rent')}</h6>
        </div>
        <h5 className={cn(cardTrailerTextClass)}>{name}</h5>
        <div className="flex flex-row gap-1">
          <h6 className={cn(cardTrailerTextClass)}>{releaseAt ? new Date(releaseAt).toLocaleDateString('pt-BR', { year: 'numeric' }) : ''}</h6>
          <h6 className={cn(cardTrailerTextClass)}>{videoDuration || ''}</h6>
          <div className="bg-black-base rounded-lg px-1">
            <h6 className="text-white text-[6px]">{t('quality')}</h6>
          </div>
        </div>
        <h5 className="text-[#60646b] text-[5.786px] not-italic font-medium leading-[8.357px] tracking-[-0.013px]">{description.slice(0, 40)}</h5>
        <Button className="btn-primary text-[#fcfcfd] text-[5.143px] not-italic font-medium leading-[7.714px] h-[12.857px] px-[5.143px] py-0 justify-center items-center rounded-[1.929px] bg-[#5f2eea]">
          {t('RentAndGetStarted')}
        </Button>
      </div>
    </div>
  )
}
