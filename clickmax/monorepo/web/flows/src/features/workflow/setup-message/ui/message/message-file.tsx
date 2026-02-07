import { useEffect, useState } from 'react'
import type { MessageFileAsset } from '@/entities/workflow/lib/step-helpers/send-message'
import { getMessageFileAsset } from '@/entities/workflow/lib/step-helpers/send-message'
import type { SequenceSendMessageStep } from '@/entities/workflow/lib/step-helpers/sequence'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { MessageContainer } from '@/entities/workflow/ui/message'
import type { SequenceMessageProps } from '@/features/workflow/setup-message/ui/message'
import { cn } from '@/shared/lib/classnames'
import { acceptedTypes, extractFileExtensionFromType, maxSize } from '@/shared/lib/file-helpers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { useDropzoneUploadFile } from '@/shared/model/use-dropzone-upload-file'
import { PaperClip } from '@/shared/ui/icons'
import UploadLoading from '@/shared/ui/upload-loading'

export function FileMessage({ step }: SequenceMessageProps<SequenceSendMessageStep>) {
  const [file, setFile] = useState<MessageFileAsset>({
    url: '',
    type: '',
    name: '',
  })

  const { isSuccess, data, getRootProps, getInputProps, progress } = useDropzoneUploadFile({
    accept: acceptedTypes.file,
    maxSize: maxSize.file,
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
            type: 'file',
            fileExtension: extractFileExtensionFromType(data.type),
          },
        },
        meta: {
          data: {
            fileName: data.name,
            fileSize: data.size,
            fileType: data.type,
          },
        },
      })
    }
  }, [data, isSuccess, stepId])

  useEffect(() => {
    const fileAsset = getMessageFileAsset(step)

    if (!fileAsset) return

    setFile(fileAsset)
  }, [step])

  const { t } = useLocalTranslation('workflowFeatures.setupMessage.file')

  return (
    <div className="group w-full min-w-0">
      <MessageContainer hasContent={!!file.url} isLoading={isLoading}>
        {isLoading ? (
          <UploadLoading progress={50} />
        ) : (
          <div
            {...getRootProps({ className: 'dropzone' })}
            className="z-20 flex h-[120px] w-full flex-col items-center justify-center gap-1 p-6"
          >
            <PaperClip className={cn('text-gray-500', file.url && 'text-black-base')} />
            <input {...getInputProps()} />
            <p className="z-50 w-full font-medium text-[13px] text-gray-500 text-xs leading-[120%]">
              <button
                type="button"
                className={cn(
                  'w-full break-words font-medium text-primary-800',
                  file.url && 'text-black-base',
                )}
              >
                {file.url ? file.name : t('emptyState')}
              </button>
            </p>
          </div>
        )}
      </MessageContainer>

      {/* {file.url && !isLoading && <MessageButtons step={step} />} */}
    </div>
  )
}
