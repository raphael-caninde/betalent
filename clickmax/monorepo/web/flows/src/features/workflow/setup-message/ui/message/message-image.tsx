import { Button } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import type { SequenceSendMessageStep } from '@/entities/workflow/lib/step-helpers/sequence'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { MessageContainer } from '@/entities/workflow/ui/message'
import type { SequenceMessageProps } from '@/features/workflow/setup-message/ui/message'
import {
  acceptedTypes,
  extractFileExtensionFromType,
  getFileExtensionFromUrl,
  maxSize,
} from '@/shared/lib/file-helpers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { useDropzoneUploadFile } from '@/shared/model/use-dropzone-upload-file'
import { ImageIcon } from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'
import * as Popover from '@/shared/ui/popover'
import { SheetLabel } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'
import UploadLoading from '@/shared/ui/upload-loading'

interface ImageAsset {
  url: string
  type: string
}

export function ImageMessage({ step }: SequenceMessageProps<SequenceSendMessageStep>) {
  const [image, setImage] = useState<ImageAsset>({ url: '', type: '' })
  const [popoverImageSrc, setPopoverImage] = useState<string>('')
  const { isSuccess, data, getRootProps, getInputProps, progress } = useDropzoneUploadFile({
    accept: acceptedTypes.image,
    maxSize: maxSize.image,
  })

  const { updateSendMessageStep } = useWorkflowStep()

  const stepId = step.id

  const isLoading = progress > 0 && !isSuccess

  useEffect(() => {
    if (isSuccess && data) {
      updateSendMessageStep(stepId, {
        input: {
          message: {
            content: data.url,
            type: 'image',
            fileExtension: extractFileExtensionFromType(data.type),
          },
        },
      })
    }
  }, [data, isSuccess, stepId])

  useEffect(() => {
    const currentMessage = step?.input?.message
    if (!currentMessage) return
    setImage({
      url: currentMessage.content || '',
      type: currentMessage.type || '',
    })
  }, [step])

  const { t } = useLocalTranslation('workflowFeatures.setupMessage.image')

  return (
    <div className="group w-full">
      <MessageContainer hasContent={!!image.url} isLoading={isLoading}>
        {isLoading ? (
          <UploadLoading progress={50} />
        ) : image.url ? (
          <img alt="uploaded" src={image.url} className="max-h-[348px] w-full object-contain" />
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
              </button>{' '}
              {t('or')}{' '}
              <Popover.Popover>
                <Popover.PopoverTrigger asChild>
                  <button
                    type="button"
                    onClick={(event) => event.stopPropagation()}
                    className="z-50 font-medium text-primary-800"
                  >
                    {t('insertUrl')}
                  </button>
                </Popover.PopoverTrigger>
                <Popover.PopoverContent
                  className="p-0"
                  onClick={(event) => event.stopPropagation()}
                >
                  <Popover.PopoverHeader>
                    <Popover.PopoverHeaderTitle>{t('insertUrl')}</Popover.PopoverHeaderTitle>
                  </Popover.PopoverHeader>

                  <div className="flex flex-col gap-8 p-5">
                    <div>
                      <SheetLabel>{t('image')}</SheetLabel>
                      <Input
                        placeholder={t('urlPlaceholder')}
                        value={popoverImageSrc}
                        onChange={(event) => {
                          setPopoverImage(event.target.value)
                        }}
                      />
                    </div>

                    <Button
                      type="button"
                      variant="solid"
                      colorScheme="primary"
                      className="min-w-[166px]"
                      onClick={() => {
                        const extension = getFileExtensionFromUrl(popoverImageSrc)

                        if (!extension) {
                          appToast.error({
                            title: t('invalidImageTitle'),
                            description: t('invalidImageDescription'),
                          })
                          return
                        }

                        setImage({ url: popoverImageSrc, type: extension })
                        updateSendMessageStep(stepId, {
                          input: {
                            message: {
                              type: 'image',
                              content: popoverImageSrc,
                              fileExtension: extension,
                            },
                          },
                        })
                      }}
                    >
                      {t('save')}
                    </Button>
                  </div>
                </Popover.PopoverContent>
              </Popover.Popover>
            </p>
          </div>
        )}
      </MessageContainer>

      {/* image.url && !isLoading && <MessageButtons step={step} /> */}
    </div>
  )
}
