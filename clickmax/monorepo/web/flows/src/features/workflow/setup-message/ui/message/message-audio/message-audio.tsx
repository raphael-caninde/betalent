import { useEffect, useState } from 'react'
import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import type { MessageStepMetadata } from '@/entities/workflow/lib/step-helpers/send-message'
import {
  getMessageFileAsset,
  type MessageFileAsset,
} from '@/entities/workflow/lib/step-helpers/send-message'
import type { SequenceSendMessageStep } from '@/entities/workflow/lib/step-helpers/sequence'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { MessageContainer } from '@/entities/workflow/ui/message'
import type { SequenceMessageProps } from '@/features/workflow/setup-message/ui/message'
import { AudioPlayer } from '@/features/workflow/setup-message/ui/message/message-audio/audio-player'
import { AudioRecorder } from '@/features/workflow/setup-message/ui/message/message-audio/audio-recorder'
import { acceptedTypes, extractFileExtensionFromType, maxSize } from '@/shared/lib/file-helpers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { useDropzoneUploadFile } from '@/shared/model/use-dropzone-upload-file'
import { Audio, AudioMicrophone } from '@/shared/ui/icons'
import UploadLoading from '@/shared/ui/upload-loading'

const AudioMessage = ({ step }: SequenceMessageProps<SequenceSendMessageStep>) => {
  const [isRecording, setIsRecording] = useState(false)
  const [isRecorded, setIsRecorded] = useState(false)
  const [audio, setAudio] = useState<MessageFileAsset>({
    url: '',
    name: '',
    type: '',
  })

  const { isSuccess, isPending, progress, data, getRootProps, getInputProps, uploadFile } =
    useDropzoneUploadFile({
      accept: acceptedTypes.audio,
      maxSize: maxSize.audio,
    })

  const { updateSendMessageStep } = useWorkflowStep()

  const stepId = step.id

  const isLoading = (progress > 0 && !isSuccess) || isPending

  useEffect(() => {
    if (!isSuccess || !data) return

    const { name, size, type, url } = data

    const fileExtension = extractFileExtensionFromType(type)
    const metadata: MessageStepMetadata = {
      fileName: name,
      fileSize: size,
      fileType: type,
      isRecorded,
    }
    updateSendMessageStep(stepId, {
      input: { message: { content: url, type: 'audio', fileExtension } },
      meta: { data: metadata },
    })
  }, [data, isSuccess, stepId])

  useEffect(() => {
    const fileAsset = getMessageFileAsset(step)

    if (!fileAsset) return

    setAudio(fileAsset)
  }, [step])

  function onRecorded(file: File) {
    setIsRecorded(true)
    void uploadFile({
      file,
      progressCallBack(progressEvent) {
        if (progressEvent.progress) setIsRecording(false)
      },
    })
  }

  const metadata = getStepMetadata(step)

  const { t } = useLocalTranslation('workflowFeatures.setupMessage.audio')

  function renderAudioMessage() {
    if (isRecording) {
      return (
        <MessageContainer>
          <div className="bg-gray-base px-[11px] py-7">
            <AudioRecorder onCancel={() => setIsRecording(false)} onRecorded={onRecorded} />
          </div>
        </MessageContainer>
      )
    }

    if (isLoading) {
      return (
        <MessageContainer isLoading>
          <UploadLoading progress={progress} />
        </MessageContainer>
      )
    }

    if (audio?.url) {
      return (
        <MessageContainer hasContent>
          <div className="z-20 flex w-full flex-col gap-6 px-[11px] py-[14px]">
            <AudioPlayer audioUrl={audio.url} />

            {!metadata?.isRecorded ? (
              <p className="z-50 font-medium text-[13px] text-gray-600 text-xs leading-[120%]">
                {audio.name}
              </p>
            ) : null}
          </div>
        </MessageContainer>
      )
    }

    return (
      <div className="grid grid-cols-2 gap-4">
        <MessageContainer>
          <div
            {...getRootProps({ className: 'dropzone' })}
            className="z-20 flex h-[120px] w-full flex-col items-center justify-center gap-4 bg-white p-6"
          >
            <Audio className="ml-2 text-gray-500" />
            <input {...getInputProps()} />
            <p className="z-50 font-medium text-[13px] text-primary-800 text-xs leading-[120%]">
              <button type="button">{t('uploadAudio')}</button>
            </p>
          </div>
        </MessageContainer>
        <MessageContainer className="cursor-pointer" onClick={() => setIsRecording(true)}>
          <div className="flex h-[120px] w-full flex-col items-center justify-center gap-4 bg-white p-6">
            <AudioMicrophone className="ml-2 text-gray-500" />

            <p className="font-medium text-[13px] text-primary-800 text-xs leading-[120%]">
              {t('recordAudio')}
            </p>
          </div>
        </MessageContainer>
      </div>
    )
  }

  return (
    <div className="w-full">
      {renderAudioMessage()}

      {/* {audio.url && !isLoading && <MessageButtons step={step} />} */}
    </div>
  )
}

AudioMessage.displayName = 'AudioMessage'

export { AudioMessage }
