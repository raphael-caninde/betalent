import { useWavesurfer } from '@/features/workflow/setup-message/model/use-wavesurfer'
import { AudioDuration } from '@/features/workflow/setup-message/ui/message/message-audio/audio-duration'
import { AudioWaveform } from '@/features/workflow/setup-message/ui/message/message-audio/audio-waveform'
import { cn } from '@/shared/lib/classnames'
import { AudioPause, PlayIcon } from '@/shared/ui/icons'

interface AudioPlayerProps {
  audioUrl: string
  small?: boolean
}

export function AudioPlayer({ audioUrl, small }: AudioPlayerProps) {
  const { playing, totalTime, remainingTime, playPause, setContainer } = useWavesurfer(
    {
      url: audioUrl,
      height: 15,
      barWidth: small ? 2 : 3,
      barGap: small ? 3 : 5,
    },
    [audioUrl, small],
  )

  return (
    <div
      className={cn('flex items-center gap-6', small && 'gap-3')}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <button
        className={cn(
          'relative flex h-6 w-6 items-center justify-center rounded-full bg-primary-800',
          { 'h-4 w-4': small },
        )}
        type="button"
        onClick={playPause}
      >
        {playing ? (
          <AudioPause
            fill="white"
            className="text-white"
            width={small ? 10 : 18}
            height={small ? 10 : 18}
          />
        ) : (
          <PlayIcon
            fill="white"
            className={cn('absolute left-[30%]', small && 'left-[35%]')}
            width={small ? 6 : 12}
            height={small ? 6 : 12}
          />
        )}
      </button>

      <AudioWaveform ref={setContainer} isLoading={!totalTime} small={small} />

      <AudioDuration duration={remainingTime} small={small} />
    </div>
  )
}
