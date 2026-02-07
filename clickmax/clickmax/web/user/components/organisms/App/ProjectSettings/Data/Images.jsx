'use client'

import { Button, Icons, Label, Spinner } from '@/components/atoms'
import { FileDrop } from '@/components/molecules'
import { globalActions } from '@/store'
import { projectActions, projectStore } from '@/store/ducks/project'
import { cn } from '@/utils/classnames'
import { useParams } from 'next/navigation'
import { useEffect, useId, useState } from 'react'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { SectionBox } from '@clickmax/ui'

function LoadingStatus () {
  const t = useTranslations('ProjectSetting.Data')

  return (
    <div className='flex gap-4 flex-col items-center'>
      <Spinner />
      <p className='font-bold text-center'>{t('loading')}</p>
    </div>
  )
}

function FilledImage ({ image, hover }) {
  const t = useTranslations('ProjectSetting.Data')

  const preventCache = useId()
  return (
    <>
      <div className={`rounded-lg w-full h-full absolute bg-[#2c2c2caa] opacity-${hover ? 100 : 0} transition-opacity`}>
        <div className='flex items-center justify-center h-full'>
          <Button className='bg-white text-heading'>
          {t('replaceImage')}
          </Button>
        </div>
      </div>
      <div className='w-full h-full'>
        <img
          src={`${image}?preventCache=${preventCache}`}
          alt={t('replaceImageAlt')}
          className='w-full h-full object-cover rounded-lg'
        />
      </div>
    </>
  )
}

function EmptyImage ({ storeKey }) {
  const t = useTranslations('ProjectSetting.Data')

  return (
    <div className='flex gap-4 flex-col items-center'>
      <Icons.AddImage />
      <p className='font-bold text-center'>{t('EmptyImage.text1')}<span className='text-primary-max'>{t('EmptyImage.text2')}</span></p>
      <p className='text-xs text-neutral-500 text-center'>{t('EmptyImage.text2')} {storeKey === 'changeBanner' ? '2MB' : '150KB'}</p>
      <p className='text-xs text-neutral-500 text-center'>{t('EmptyImage.text3')}</p>
    </div>
  )
}

function ImageUploader ({ defaultImage, actionUpload, storeKey, dragAreaClassName }) {
  const t = useTranslations('ProjectSetting.Data')

  const { projectSlug } = useParams()
  const [isDragActive, setIsDragActive] = useState(false)
  const [hasError, setHasError] = useState(false)
  const [hover, setHover] = useState(false)

  const store = useSnapshot(projectStore)
  const { isLoading, data: finalUrl } = store[storeKey]
  const image = finalUrl || defaultImage
  const hasImage = !!image

  return (
    <FileDrop
      onError={() => {
        setHasError(true)
      }}
      onReset={() => {
        setHasError(false)
      }}
      onDrag={(isDragActive) => {
        setIsDragActive(isDragActive)
      }}
      fileDropConfig={{
        onDrop: (files) => {
          setHasError(false)
          const file = files[0]

          if (storeKey === 'changeBanner') {
            if (file.size <= 2000000) {
              actionUpload(projectSlug, file)

              return
            } else {
              setHasError(true)
              globalActions.toast.open({ description: t('ImageUploader.description1'), type: 'error' })
              return
            }
          }

          if (storeKey === 'changeIcon') {
            if (file.size <= 150000) {
              actionUpload(projectSlug, file)

              return
            } else {
              setHasError(true)
              globalActions.toast.open({ description: t('ImageUploader.description2'), type: 'error' })
              return
            }
          }
          actionUpload(projectSlug, file)
        },
        accept: {
          'image/*': ['.png', '.jpg']
        },
        maxFiles: 1
      }}
      className={cn(
        hasError ? 'border-error-light' : 'border-[#BDCEDD]',
        'w-fit h-fit',
        'rounded-lg border-dashed border-2',
        storeKey
      )}
    >
      <div
        onMouseEnter={() => setHover(true)}
        onMouseLeave={() => setHover(false)}
        className={cn('bg-white rounded-2xl relative w-[258px] h-[380px] flex items-center justify-center flex-col transition-all', hasImage ? 'p-0' : 'p-8', isDragActive && 'bg-[#D7DDE6]', dragAreaClassName)}
      >
        {isLoading
          ? <LoadingStatus />
          : hasImage
            ? (
            <FilledImage image={image} hover={hover} />
              )
            : (
          <EmptyImage storeKey={storeKey} />
              )}
      </div>
    </FileDrop>
  )
}

export default function Banners ({ slug }) {
  const t = useTranslations('ProjectSetting.Data')

  useEffect(() => {
    return () => {
      projectActions.clearImages()
    }
  }, [])

  const { show } = useSnapshot(projectStore)

  useEffect(() => {
    projectActions.show({ projectSlug: slug })
  }, [slug])

  return (
    <SectionBox.Assembled title={t('titleImage')} subtitle={t('descriptionImage')} rootClassName='my-8' >
      <div className='w-full flex flex-wrap gap-16'>
        <div>
          <Label className='text-[#363940] text-base font-bold'>{t('projectImageTitle')}</Label>
          <ImageUploader defaultImage={show.data?.imageCoverUrl} actionUpload={projectActions.changeBanner} storeKey='changeBanner' />
        </div>
        <div>
          <Label className='text-[#363940] text-base font-bold'>{t('projectImageSubtitle')}</Label>
          <ImageUploader defaultImage={show.data?.imageIconUrl} actionUpload={projectActions.changeIcon} storeKey='changeIcon' dragAreaClassName="h-[258px]" />
        </div>
      </div>
    </SectionBox.Assembled>
  )
}
