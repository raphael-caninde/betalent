import type { Dispatch, SetStateAction } from 'react'
import { useEffect } from 'react'
import type { Accept } from 'react-dropzone'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import { maxSize } from '@/shared/lib/file-helpers'
import { useDropzoneUploadFile } from '@/shared/model/use-dropzone-upload-file'
import Icons from '../icons'
import { InputPopover } from '../input-popover'
import UploadLoading from '../upload-loading'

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

  const { t: translation } = useTranslation()
  const t = translation('Components.ImageDropzone', { returnObjects: true })

  return (
    <div
      className={cn(
        'group relative w-full cursor-pointer overflow-hidden rounded-lg bg-[#F8F9FA] outline-dashed outline-[1.5px] outline-gray-300 hover:border hover:border-gray-400 hover:outline-none',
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
              <Icons.Delete width={24} height={24} className="stroke-red-900" />
            </button>
          ) : null}
          <img alt="uploaded" src={image} className="max-h-[348px] w-full object-cover" />
        </>
      ) : (
        <div
          {...getRootProps({ className: 'dropzone' })}
          className="z-20 flex h-[120px] w-full flex-col items-center justify-center gap-4 p-6"
        >
          <Icons.ImageIcon className="text-blue-600" />
          <input {...getInputProps()} />
          <p className="z-50 font-medium text-[13px] text-gray-500 text-xs leading-[120%]">
            <button type="button" className="font-medium text-blue-600">
              {t.uploadImage}
            </button>
            {t.or}
            <InputPopover
              trigger={
                <button
                  type="button"
                  onClick={(event) => event.stopPropagation()}
                  className="z-50 font-medium text-blue-600"
                >
                  {t.insertURL}
                </button>
              }
              label={
                !hideLabel ? (
                  <label
                    className={'mb-4 block font-medium text-black-base text-sm tracking-tighter'}
                  >
                    {t.label}
                  </label>
                ) : null
              }
              inputPlaceholder={t.placeholder}
              title={t.insertURL}
              onSubmit={onUpload}
            />
          </p>
        </div>
      )}
    </div>
  )
}
