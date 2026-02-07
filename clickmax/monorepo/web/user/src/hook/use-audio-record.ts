import { type DependencyList, useEffect, useState } from 'react'
import RecordPlugin from 'wavesurfer.js/dist/plugins/record'
import { type UseWaveSurferOptions, useAudioPlayer } from './use-audio-player'

export function useAudioRecord(
  onRecordEnd: (blob: Blob) => void,
  onError: () => void,
  options: UseWaveSurferOptions,
  dependencies: DependencyList,
) {
  const [recordPlugin, setRecordPlugin] = useState<RecordPlugin>()
  const [progressTime, setProgressTime] = useState(0)
  const wv = useAudioPlayer(options, dependencies)
  const { wavesurfer } = wv

  useEffect(() => {
    if (!wavesurfer) return

    const record = wavesurfer.registerPlugin(RecordPlugin.create())

    const rmEnd = record.on('record-end', (b) => onRecordEnd(b))
    const rmProgress = record.on('record-progress', (t) => setProgressTime(t / 1000))

    async function startRecording() {
      try {
        await record.startRecording()
      } catch {
        onError()
      }
    }

    setRecordPlugin(record)
    void startRecording()

    return () => {
      rmEnd()
      rmProgress()
      record.destroy()
    }
  }, [wavesurfer])

  return { ...wv, recordPlugin, progressTime }
}
