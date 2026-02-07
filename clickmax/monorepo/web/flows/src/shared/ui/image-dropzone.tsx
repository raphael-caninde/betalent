import type { Dispatch, SetStateAction } from 'react'
import { useEffect } from 'react'
import type { Accept } from 'react-dropzone'
import { cn } from '@/shared/lib/classnames'
import { maxSize } from '@/shared/lib/file-helpers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { useDropzoneUploadFile } from '@/shared/model/use-dropzone-upload-file'
import { Delete, ImageIcon } from '@/shared/ui/icons'
import { InputPopover } from '@/shared/ui/input-popover'
import UploadLoading from '@/shared/ui/upload-loading'

interface ImageDropzoneProps {
  image: string | undefined
  accept: Accept
  hideLabel?: boolean
  onUpload: (src: string) => void
  onLoading?: Dispatch<SetStateAction<boolean>>
  onRemove?: () => Promise<void> | void
}

export function ImageDropzone({
  onUpload,
  image,
  accept,
  onLoading,
  onRemove,
  hideLabel,
}: ImageDropzoneProps) {
  const { getInputProps, getRootProps, data, isSuccess, progress } = useDropzoneUploadFile({
    accept,
    maxSize: maxSize.image,
  })

  useEffect(() => {
    if (data?.url) onUpload(data.url)
  }, [data?.url])

  const isLoading = progress > 0 && !isSuccess

  useEffect(() => {
    onLoading?.(isLoading)
  }, [isLoading])

  const { t } = useLocalTranslation('shared.imageDropzone')

  return (
    <div
      className={cn(
        'group relative w-full overflow-hidden rounded-lg outline-dashed outline-[1.5px] outline-gray-300 hover:outline-primary-500',
        {
          'outline-none': isLoading,
          'bg-[#F9FAFB] outline outline-[1.5px]': image,
        },
      )}
    >
      {isLoading ? (
        <UploadLoading progress={50} />
      ) : image ? (
        <>
          {onRemove ? (
            <button
              className="absolute top-2 right-2 z-10 hidden rounded-full bg-white hover:bg-gray-100 group-hover:block"
              type="button"
              onClick={(e) => {
                e.stopPropagation()

                void onRemove()
              }}
            >
              <Delete width={24} height={24} className="stroke-red-900" />
            </button>
          ) : null}
          <img alt="uploaded" src={image} className="max-h-[348px] w-full object-contain" />
        </>
      ) : (
        <div
          {...getRootProps({ className: 'dropzone' })}
          className="z-20 flex h-[120px] w-full flex-col items-center justify-center gap-4 p-6"
        >
          <ImageIcon className="text-gray-500" />
          <input {...getInputProps()} />
          <p className="z-50 font-medium text-[13px] text-gray-500 text-xs leading-[120%]">
            <button type="button" className="font-medium text-primary-800">
              {t('uploadImage')}
            </button>
            {t('or')}
            <InputPopover
              trigger={
                <button
                  type="button"
                  onClick={(event) => event.stopPropagation()}
                  className="z-50 font-medium text-primary-800"
                >
                  {t('insertURL')}
                </button>
              }
              label={
                !hideLabel ? (
                  <label
                    className={'mb-4 block font-medium text-black-base text-sm tracking-tighter'}
                  >
                    {t('label')}
                  </label>
                ) : null
              }
              inputPlaceholder={t('placeholder')}
              title={t('insertURL')}
              onSubmit={onUpload}
            />
          </p>
        </div>
      )}
    </div>
  )
}
