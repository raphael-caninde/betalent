import { type DependencyList, useEffect, useState } from 'react'
import type WaveSurfer from 'wavesurfer.js'
import type { WaveSurferOptions } from 'wavesurfer.js'
import { createWaveSurferInstance } from '@/features/workflow/setup-message/lib/audio/audio-helpers'

export type UseWaveSurferOptions = Omit<WaveSurferOptions, 'container'>

export function useWavesurfer(options: UseWaveSurferOptions, dependencies: DependencyList) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const [wavesurfer, setWavesurfer] = useState<WaveSurfer>()
  const [totalTime, setTotalTime] = useState(0)
  const [currentTime, setCurrentTime] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!container) return

    const wv = createWaveSurferInstance({ container, ...options })

    wv.on('ready', (time) => setTotalTime(time))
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

  function playPause() {
    void wavesurfer?.playPause()
    setPlaying((p) => !p)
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
