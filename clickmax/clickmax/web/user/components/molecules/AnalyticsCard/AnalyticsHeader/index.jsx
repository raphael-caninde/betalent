import { cn } from '@/utils/classnames'

export function AnalyticsHeader ({ title, subtitle, isBounceRate, type }) {
  return (
    <div
      className={cn('flex flex-col gap-2 pb-6', {
        'pb-0': type === 'utm',
        'gap-1 pb-5': isBounceRate,
      })}
    >
      <div
        className={cn('flex items-center gap-2', {
          'gap-0 flex justify-between': isBounceRate,
        })}
      >
        <h2
          className={cn('text-lg whitespace-nowrap font-semibold', {
            'text-[14px]': isBounceRate,
          })}
        >
          {title}
        </h2>
        {/* <Icons.Info className="min-w-[16px] min-h-[16px]" /> */}
      </div>
      <h3
        className={cn('text-[12px]', {
          'whitespace-nowrap': isBounceRate,
        })}
      >
        {subtitle}
      </h3>
    </div>
  )
}
