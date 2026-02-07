import { useEffect, useState } from 'react'
import WaveSurfer from 'wavesurfer.js'
import RecordPlugin from 'wavesurfer.js/dist/plugins/record'

/**
 * @typedef {import('wavesurfer.js').WaveSurferOptions} WaveSurferOptions
 * @typedef {import('wavesurfer.js/dist/plugins').WaveSurferOptions} WaveSurferOptions
 * @typedef {Omit<WaveSurferOptions, 'container'>} AudioPlayerOptions
 * @typedef {import('react')} React
 */

/**
 * @param {WaveSurferOptions} options
 */
export function createWaveSurferInstance (options) {
  return WaveSurfer.create({
    waveColor: '#7a8696',
    progressColor: '#3510ca',
    height: 16,
    width: 'auto',
    barGap: 5,
    barWidth: 3,
    barRadius: 5,
    cursorWidth: 0,
    backend: 'MediaElement',
    ...options,
  })
}

/**
 * @param {AudioPlayerOptions} options
 * @param {React.DependencyList} dependencies
 */
export function useAudioPlayer (options, dependencies) {
  const [container, setContainer] = useState(null)
  /**
   * @type {[WaveSurfer | undefined, React.Dispatch<React.SetStateAction<WaveSurfer>>]}
   */
  const [wavesurfer, setWavesurfer] = useState()
  const [totalTime, setTotalTime] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!container) return

    const wv = createWaveSurferInstance({ container, ...options })

    wv.on('ready', time => setTotalTime(time))
    wv.on('audioprocess', () => setCurrentTime(wv.getCurrentTime()))
    wv.on('finish', () => {
      setPlaying(false)
      wv.stop()
    })

    setWavesurfer(wv)

    return () => {
      wv.destroy()
    }
  }, [...dependencies, container])

  function playPause () {
    wavesurfer?.playPause()
    setPlaying(p => !p)
  }

  return {
    wavesurfer,
    container,
    totalTime,
    playing,
    remainingTime: totalTime - currentTime,
    setContainer,
    playPause,
  }
}

/**
 *
 * @param {(Blob) => void} onRecordEnd
 * @param {() => void} onError
 * @param {AudioPlayerOptions} options
 * @param {React.DependencyList} dependencies
 */
export function useAudioRecord (onRecordEnd, onError, options, dependencies) {
  /**
   * @type {[RecordPlugin | undefined, React.Dispatch<React.SetStateAction<RecordPlugin>>]}
   */
  const [recordPlugin, setRecordPlugin] = useState()
  const [progressTime, setProgressTime] = useState(0)
  const wv = useAudioPlayer(options, dependencies)
  const { wavesurfer } = wv

  useEffect(() => {
    if (!wavesurfer) return

    const record = wavesurfer.registerPlugin(RecordPlugin.create())

    const rmEnd = record.on('record-end', b => onRecordEnd(b))
    const rmProgress = record.on('record-progress', t =>
      setProgressTime(t / 1000)
    )

    async function startRecording () {
      try {
        await record.startRecording()
      } catch {
        onError()
      }
    }

    setRecordPlugin(record)
    startRecording()

    return () => {
      rmEnd()
      rmProgress()
      record.destroy()
    }
  }, [wavesurfer])

  return { ...wv, recordPlugin, progressTime }
}
