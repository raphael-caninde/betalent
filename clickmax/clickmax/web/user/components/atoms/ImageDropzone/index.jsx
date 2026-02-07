'use client'

import { useEffect } from 'react'
import { cn } from '@/utils/classnames'
import { useDropzoneUploadFile } from '@/hooks/useDropzoneUpload-file'
import { useTranslations } from 'next-intl'
import { InputPopover, Spinner, Icons } from '@/components/atoms'

export default function ImageDropzone ({
  onUpload,
  image,
  accept,
  onLoading,
  onRemove,
  hideLabel,
}) {
  const t = useTranslations('Components.ImageDropzone')

  const { getInputProps, getRootProps, data, isSuccess, progress } =
    useDropzoneUploadFile({
      accept,
    })

  useEffect(() => {
    if (data?.url) onUpload(data.url)
  }, [data?.url])

  const isLoading = progress > 0 && !isSuccess

  useEffect(() => {
    onLoading?.(isLoading)
  }, [isLoading])

  return (
    <div
      className={cn(
        'group relative w-full overflow-hidden rounded-lg outline-dashed outline-[1.5px] outline-gray-300 hover:outline-primary-500 py-2',
        {
          'outline-none': isLoading,
          'bg-[#F9FAFB] outline outline-[1.5px]': image,
        }
      )}
    >
      {isLoading
        ? (
        <Spinner className="w-5 h-5" />
          )
        : image
          ? (
              <>
                {onRemove
                  ? (
                      <button
                        className='absolute right-2 top-2 z-10 hidden rounded-full bg-white hover:bg-gray-100 group-hover:block'
                        type='button'
                        onClick={(e) => {
                          e.stopPropagation()

                          onRemove()
                        }}
                      >
                        <Icons.Delete width={24} height={24} className='stroke-red-900' />
                      </button>
                    )
                  : null}
                <img src={image} className='max-h-[348px] w-full object-contain' />
              </>
            )
          : (
              <div
                {...getRootProps({ className: 'dropzone' })}
                className='z-20 flex h-[120px] w-full flex-col items-center justify-center gap-4 p-6'
              >
                <Icons.ImageIcon className='text-gray-500' />
                <input {...getInputProps()} />
                <p className='z-50 text-[13px] text-xs font-medium leading-[120%] text-gray-500'>
                  <button type='button' className='font-medium text-primary-800'>
                    {t('uploadImage')}
                  </button>
                  {t('or')}
                  <InputPopover
                    trigger={
                      <button
                        type='button'
                        onClick={event => event.stopPropagation()}
                        className='z-50 font-medium text-primary-800'
                      >
                        {t('insertURL')}
                      </button>
                    }
                    label={
                      !hideLabel
                        ? (
                            <label
                              className={
                                'mb-4 block text-sm font-medium tracking-tighter text-black-base'
                              }
                            >
                              {t('label')}
                            </label>
                          )
                        : null
                    }
                    inputPlaceholder={t('placeholder')}
                    title={t('insertURL')}
                    submit={onUpload}
                  />
                </p>
              </div>
            )}
    </div>
  )
}
