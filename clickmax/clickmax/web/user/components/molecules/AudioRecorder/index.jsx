import { Icons } from '@/components/atoms'
import { AudioDuration } from '@/components/atoms/AudioDuration'
import { AudioWaveform } from '@/components/atoms/AudioWaveform'
import { useAudioRecord } from '@/hooks/useAudioPlayer'
import { globalActions } from '@/store'
import { useTranslations } from 'next-intl'
import { v4 as uuidv4 } from 'uuid'

export function AudioRecorder ({ onCancel, onRecorded }) {
  const t = useTranslations('Components.AudioRecorder')

  function onRecordEnd (blob) {
    const file = new File([blob], `${uuidv4()}.webm`, { type: 'audio/webm' })

    onRecorded(file)
  }

  function onError () {
    onCancel()
    globalActions.toast.open({
      type: 'error',
      title: t('errorTitle'),
      description: t('errorDescription')
    })
  }

  const { setContainer, recordPlugin, progressTime } = useAudioRecord(
    onRecordEnd,
    onError,
    { height: 13, barWidth: 2, barGap: 3 },
    []
  )

  function handleSave () {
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
