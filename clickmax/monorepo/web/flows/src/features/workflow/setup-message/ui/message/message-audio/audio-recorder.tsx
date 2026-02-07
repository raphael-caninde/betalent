import { v4 } from 'uuid'
import { useWavesurferRecord } from '@/features/workflow/setup-message/model/use-wavesurfer-record'
import { AudioDuration } from '@/features/workflow/setup-message/ui/message/message-audio/audio-duration'
import { AudioWaveform } from '@/features/workflow/setup-message/ui/message/message-audio/audio-waveform'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Check, X } from '@/shared/ui/icons'
import { appToast } from '@/shared/ui/toast'

interface AudioRecorderProps {
  onCancel(): void
  onRecorded(file: File): void
}

export function AudioRecorder({ onCancel, onRecorded }: AudioRecorderProps) {
  function onRecordEnd(blob: Blob) {
    const file = new File([blob], `${v4()}.webm`, { type: 'audio/webm' })

    onRecorded(file)
  }

  const { t } = useLocalTranslation('workflowFeatures.setupMessage.audio.recorder')

  function onError() {
    onCancel()
    appToast.error({
      title: t('errorTitle'),
      description: t('errorDescription'),
      duration: 5000,
    })
  }

  const { setContainer, recordPlugin, progressTime } = useWavesurferRecord(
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
        onClick={onCancel}
        type="button"
      >
        <X className="text-white" />
      </button>

      <div className="h-3 w-3 rounded-full bg-[#e56659]" />

      <AudioDuration duration={progressTime} />

      <AudioWaveform ref={setContainer} />

      <button
        className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-800"
        onClick={handleSave}
        type="button"
      >
        <Check className="text-white" width={16} height={16} />
      </button>
    </div>
  )
}
