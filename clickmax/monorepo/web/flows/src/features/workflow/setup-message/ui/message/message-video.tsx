import { useEffect, useState } from 'react'
import type { SequenceSendMessageStep } from '@/entities/workflow/lib/step-helpers/sequence'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { MessageContainer } from '@/entities/workflow/ui/message'
import type { SequenceMessageProps } from '@/features/workflow/setup-message/ui/message'
import { acceptedTypes, extractFileExtensionFromType, maxSize } from '@/shared/lib/file-helpers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { useDropzoneUploadFile } from '@/shared/model/use-dropzone-upload-file'
import { Video } from '@/shared/ui/icons'
import UploadLoading from '@/shared/ui/upload-loading'

interface VideoAsset {
  url: string
  type: string
}

export function VideoMessage({ step }: SequenceMessageProps<SequenceSendMessageStep>) {
  const [video, setVideo] = useState<VideoAsset>({ url: '', type: '' })

  const { isSuccess, data, getRootProps, getInputProps, progress } = useDropzoneUploadFile({
    accept: acceptedTypes.video,
    maxSize: maxSize.video,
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
            type: 'video',
            fileExtension: extractFileExtensionFromType(data.type),
          },
        },
      })
    }
  }, [data, isSuccess, stepId])

  useEffect(() => {
    const currentMessage = step?.input?.message
    if (!currentMessage) return
    setVideo({
      url: currentMessage.content || '',
      type: currentMessage.type || '',
    })
  }, [step])

  const { t } = useLocalTranslation('workflowFeatures.setupMessage.video')

  return (
    <div className="group w-full">
      <MessageContainer hasContent={!!video.url} isLoading={isLoading}>
        {isLoading ? (
          <UploadLoading progress={50} />
        ) : video.url ? (
          <video src={video.url} controls className="h-[204px] w-full rounded-t-2xl object-cover" />
        ) : (
          <div
            {...getRootProps({ className: 'dropzone' })}
            className="z-20 flex h-[120px] w-full flex-col items-center justify-center gap-1 p-6"
          >
            <Video className="text-gray-500" />
            <input {...getInputProps()} />
            <p className="z-50 font-medium text-[13px] text-gray-500 text-xs leading-[120%]">
              <button type="button" className="font-medium text-primary-800">
                {t('uploadVideo')}
              </button>
            </p>
          </div>
        )}
      </MessageContainer>

      {/* {video.url && !isLoading && <MessageButtons step={step} />} */}
    </div>
  )
}
