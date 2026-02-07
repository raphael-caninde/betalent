import { Icons } from '@/components/atoms'
import { AudioDuration } from '@/components/atoms/AudioDuration'
import { AudioWaveform } from '@/components/atoms/AudioWaveform'
import { useAudioPlayer } from '@/hooks/useAudioPlayer'
import { cn } from '@/utils/classnames'

export function AudioPlayer ({ audioUrl, small }) {
  const { playing, totalTime, remainingTime, playPause, setContainer } =
    useAudioPlayer(
      {
        url: audioUrl,
        height: small ? 16 : 20,
        barWidth: small ? 3 : 4,
        barGap: small ? 3 : 5,
        barHeight: 3,
        barRadius: 10
      },
      [audioUrl, small]
    )

  return (
    <div
      className={cn('flex items-center gap-6 flex-1', small && 'gap-[10px]')}
      onClick={e => e.stopPropagation()}
    >
      <button
        className={cn(
          'relative flex h-6 w-6 items-center justify-center rounded-full bg-primary-800',
          { 'h-5 w-5': small }
        )}
        type="button"
        onClick={playPause}
      >
        {playing
          ? (
          <Icons.PauseAudio
            fill="white"
            className="text-white"
            width={small ? 12 : 18}
            height={small ? 12 : 18}
          />
            )
          : (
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
