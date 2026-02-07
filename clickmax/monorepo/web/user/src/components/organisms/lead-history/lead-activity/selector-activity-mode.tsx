import { tv } from 'tailwind-variants'
import { TimelineList, TimelineZigZag } from '@/shared/ui/icons'

export type ActivityModeType = 'list' | 'zig-zap'

type SelectorActivityModeProps = {
  mode: ActivityModeType
  setMode: (value: ActivityModeType) => void
}

export const SelectorActivityMode = ({ mode, setMode }: SelectorActivityModeProps) => {
  const styles = tv({
    base: 'flex h-7 w-10 items-center justify-center rounded-full text-neutral-900 transition duration-300 ease-in-out',
    variants: {
      active: {
        false: '',
        true: 'border border-[#ffffff29] bg-neutral-900 text-neutral-50 shadow-button-black',
      },
    },
  })

  return (
    <div className="flex h-[32px] w-[92px] items-center justify-center gap-1 rounded-full border border-[#ffffffb8] shadow-button-shadow">
      <button
        type="button"
        className={styles({
          active: mode === 'zig-zap',
        })}
        onClick={() => {
          setMode('zig-zap')
        }}
      >
        <TimelineZigZag />
      </button>
      <button
        type="button"
        className={styles({
          active: mode === 'list',
        })}
        onClick={() => {
          setMode('list')
        }}
      >
        <TimelineList />
      </button>
    </div>
  )
}
