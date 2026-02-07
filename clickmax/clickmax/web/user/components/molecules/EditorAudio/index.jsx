import { Icons } from '@/components/atoms'
import { FileDrop } from '@/components/molecules'
import { allowedMimeTypes, maxSize } from '@/constants/BroadcastUpload'
import { useErrors } from '@/hooks'
import { globalActions } from '@/store'
import { whatsAppMessageActions } from '@/store/ducks/whatsAppMessage'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { AudioPlayer } from '../AudioPlayer'
import { AudioRecorder } from '../AudioRecorder'
import { MessageContainer } from '../../atoms/MessageContainer'

export function EditorAudio ({ onChange, refferId, content }) {
  const t = useTranslations('CreateWhatsApp.Body')

  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const [isRecording, setIsRecording] = useState(false)
  const audioUrl = content ?? ''

  async function uploadAudio (file) {
    const { isSuccess, error, fileInfo } =
      await whatsAppMessageActions.crmUploads(file)

    onChange(refferId, { content: fileInfo.url, fileInfo })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('ToastUpload.title'),
        description: t('ToastUpload.description'),
        type: 'success',
      })
    } else {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })
    }

    return { isSuccess, error }
  }

  async function uploadLocalAudio (file) {
    const isValidFile = allowedMimeTypes.audio.includes(file.type)
    const isWithinSizeLimit = file.size <= maxSize.audio

    if (!isValidFile) {
      return globalActions.toast.open({
        title: t('ToastType.title'),
        description: t('ToastType.description'),
        type: 'error',
      })
    }

    if (!isWithinSizeLimit) {
      return globalActions.toast.open({
        title: t('ToastSize.title'),
        description: t('ToastSize.description'),
        type: 'error',
      })
    }

    const { isSuccess, error } = await uploadAudio(file)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('ToastUpload.title'),
        description: t('ToastUpload.description'),
        type: 'success',
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  async function onRecorded (file) {
    await uploadAudio(file)
    setIsRecording(false)
  }

  const tEditorAudio = useTranslations('Components.EditorAudio')

  if (isRecording) {
    return (
      <MessageContainer>
        <div className="bg-gray-base px-[11px] py-7">
          <AudioRecorder
            onCancel={() => setIsRecording(false)}
            onRecorded={onRecorded}
          />
        </div>
      </MessageContainer>
    )
  }

  if (audioUrl) {
    return (
      <MessageContainer hasContent>
        <div className="z-20 flex w-full p-6">
          <AudioPlayer audioUrl={audioUrl} />
        </div>
      </MessageContainer>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-4 flex-1">
      <MessageContainer>
        <FileDrop
          fileDropConfig={{
            onDrop: files => uploadLocalAudio(files[0]),
            accept: { 'audio/*': allowedMimeTypes.audio },
          }}
        >
          <div className="z-20 flex h-[120px] w-full flex-col items-center justify-center gap-4 bg-white p-6">
            <Icons.Audio className="ml-2 text-gray-500" />
            <p className="z-50 text-[13px] text-xs font-medium leading-[120%] text-primary-800">
              <button type="button">{tEditorAudio('uploadAudio')}</button>
            </p>
          </div>
        </FileDrop>
      </MessageContainer>
      <MessageContainer
        className="cursor-pointer"
        onClick={() => setIsRecording(true)}
      >
        <div className="flex h-[120px] w-full flex-col items-center justify-center gap-4 bg-white p-6">
          <Icons.Audio className="ml-2 text-gray-500" />

          <p className="text-[13px] text-xs font-medium leading-[120%] text-primary-800">
            {tEditorAudio('recordAudio')}
          </p>
        </div>
      </MessageContainer>
    </div>
  )
}
