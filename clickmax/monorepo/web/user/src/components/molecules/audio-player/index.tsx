import Icons from '@/components/atoms/icons'
import { useAudioPlayer } from '@/hook/use-audio-player'
import { cn } from '@/shared/lib/classnames'
import { AudioDuration } from '../audio-duration/audio-duration'
import { AudioWaveform } from '../audio-waveform.tsx/audio-waveform'

interface AudioPlayerProps {
  audioUrl: string
  small?: boolean
}

export function AudioPlayer({ audioUrl, small }: AudioPlayerProps) {
  const { playing, totalTime, remainingTime, playPause, setContainer } = useAudioPlayer(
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
      className={cn('flex flex-1 items-center gap-6', small && 'gap-[10px]')}
      onKeyDown={(e) => e.stopPropagation()}
    >
      <button
        className={cn(
          'relative flex h-6 w-6 items-center justify-center rounded-full bg-primary-800',
          { 'h-5 w-5': small },
        )}
        type="button"
        onClick={playPause}
      >
        {playing ? (
          <Icons.PauseAudio
            fill="white"
            className="text-white"
            width={small ? 12 : 18}
            height={small ? 12 : 18}
          />
        ) : (
          <Icons.PlayAudio
            fill="white"
            className={cn('absolute left-[30%]', small && 'left-[35%]')}
            width={small ? 8 : 12}
            height={small ? 8 : 12}
          />
        )}
      </button>

      <AudioWaveform ref={setContainer} isLoading={!totalTime} small={small} />

      <AudioDuration duration={remainingTime} small={small} />
    </div>
  )
}
