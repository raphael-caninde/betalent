import { useTranslation } from 'react-i18next'
import { v4 as uuidv4 } from 'uuid'
import Icons from '@/components/atoms/icons'
import { useAudioRecord } from '@/hook/use-audio-record'
import { appToast } from '@/shared/ui/toast'
import { AudioDuration } from '../audio-duration/audio-duration'
import { AudioWaveform } from '../audio-waveform.tsx/audio-waveform'

interface AudioRecorderProps {
  onCancel(): void
  onRecorded(file: File): void
}

export function AudioRecorder({ onCancel, onRecorded }: AudioRecorderProps) {
  const { t: translations } = useTranslation()
  const t = translations('Components.Audio.Errors', { returnObjects: true })

  function onRecordEnd(blob: Blob) {
    const file = new File([blob], `${uuidv4()}.webm`, { type: 'audio/webm' })
    onRecorded(file)
  }

  function onError() {
    onCancel()
    appToast.error({
      title: t.titleRecord,
      description: t.descriptionRecord,
    })
  }

  const { setContainer, recordPlugin, progressTime } = useAudioRecord(
    onRecordEnd,
    onError,
    { height: 13, barWidth: 2, barGap: 3 },
    [],
  )

  function handleSave() {
    recordPlugin?.stopRecording()
  }

  return (
    <div className="flex items-center gap-4">
      <button
        className="flex h-8 w-8 items-center justify-center rounded-full bg-red-800"
        type="button"
        onClick={onCancel}
      >
        <Icons.Close stroke="white" />
      </button>

      <div className="h-3 w-3 rounded-full bg-[#e56659]" />

      <AudioDuration duration={progressTime} />

      <AudioWaveform ref={setContainer} />

      <button
        className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-800"
        type="button"
        onClick={handleSave}
      >
        <Icons.Check strokeWidth="2" stroke="white" width={16} height={16} />
      </button>
    </div>
  )
}
