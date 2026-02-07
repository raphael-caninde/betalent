import type { WaveSurferOptions } from 'wavesurfer.js'
import WaveSurfer from 'wavesurfer.js'

export enum AudioPlayerState {
  Idle = 0,
  Playing = 1,
  Waiting = 2,
  Recording = 3,
}

export function createWaveSurferInstance(options: WaveSurferOptions) {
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
