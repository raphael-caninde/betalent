import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { MessageContainer } from '@/components/atoms/message-container'
import { allowedMimeTypes, maxSize } from '@/constants/broadcast-upload'
import { useUploadFileMutation } from '@/services/crm/use-crm-mutation'
import { appToast } from '@/shared/ui/toast'
import type { ContentProps } from '@/store/ducks/whatsApp-editor'
import { AudioPlayer } from '../audio-player'
import { AudioRecorder } from '../audio-recorder'
import FileDrop from '../file-drop'

interface EditorAudioProps {
  referId: string
  content: string | null | undefined
  onChange({ referId, content }: ContentProps): void
}

export function EditorAudio({ onChange, referId, content }: EditorAudioProps) {
  const { t: translations } = useTranslation()
  const t = translations('CreateWhatsApp.Body', { returnObjects: true })
  const tEditorAudio = translations('Components.Audio.Upload', { returnObjects: true })

  const crmUpload = useUploadFileMutation()

  const [isRecording, setIsRecording] = useState(false)
  const audioUrl = content ?? ''

  async function uploadAudio(file: File) {
    if (!file) {
      appToast.error({ title: 'Erro', description: 'Nenhum audio encontrado' })
      return
    }

    try {
      const response = await crmUpload.mutateAsync({ file: file! })
      onChange({
        referId: referId,
        content: { content: response.url },
      })

      appToast.success({
        title: t.ToastUpload.title,
        description: t.ToastUpload.description,
      })
    } catch (error: any) {
      appToast.error({
        title: 'Erro',
        description: error.message,
      })
    }
  }

  async function uploadLocalAudio(file: File) {
    if (!file) {
      appToast.error({
        title: 'Error',
        description: 'Erro inesperado com o arquivo',
      })
    }
    const isValidFile = allowedMimeTypes.audio.includes(file!.type)
    const isWithinSizeLimit = file!.size <= maxSize.audio

    if (!isValidFile) {
      appToast.error({ title: t.ToastType.title, description: t.ToastType.description })
      return
    }

    if (!isWithinSizeLimit) {
      appToast.error({ title: t.ToastSize.title, description: t.ToastSize.description })
      return
    }

    await uploadAudio(file!)
  }

  async function onRecorded(file: File) {
    await uploadAudio(file)
    setIsRecording(false)
  }

  if (isRecording) {
    return (
      <MessageContainer>
        <div className="bg-gray-base px-[11px] py-7">
          <AudioRecorder onCancel={() => setIsRecording(false)} onRecorded={onRecorded} />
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
    <div className="grid flex-1 grid-cols-2 gap-4">
      <MessageContainer>
        <FileDrop
          fileDropConfig={{
            onDrop: (files) => uploadLocalAudio(files[0] as File),
            accept: { 'audio/*': allowedMimeTypes.audio },
          }}
        >
          <div className="z-20 flex h-[120px] w-full flex-col items-center justify-center gap-4 bg-white p-6">
            <Icons.Audio className="ml-2 text-gray-500" />
            <p className="z-50 font-medium text-[13px] text-primary-800 text-xs leading-[120%]">
              <button type="button">{tEditorAudio.uploadAudio}</button>
            </p>
          </div>
        </FileDrop>
      </MessageContainer>
      <MessageContainer classname="cursor-pointer" onClick={() => setIsRecording(true)}>
        <div className="flex h-[120px] w-full flex-col items-center justify-center gap-4 bg-white p-6">
          <Icons.AudioMicrophone className="ml-2 text-gray-500" />

          <p className="font-medium text-[13px] text-primary-800 text-xs leading-[120%]">
            {tEditorAudio.recordAudio}
          </p>
        </div>
      </MessageContainer>
    </div>
  )
}
