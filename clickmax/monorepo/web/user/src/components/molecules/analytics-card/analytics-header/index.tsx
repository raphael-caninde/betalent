import { cn } from '@/shared/lib/classnames'

interface AnalyticsHeaderProps {
  title: string
  subtitle: string
  isBounceRate: boolean
  type: string
}

export function AnalyticsHeader({ title, subtitle, isBounceRate }: AnalyticsHeaderProps) {
  return (
    <div
      className={cn('flex flex-col gap-1 bg-[#00000005] px-6 py-4', {
        'gap-1 pb-5': isBounceRate,
      })}
    >
      <div
        className={cn('flex items-center gap-1', {
          'flex justify-between gap-0': isBounceRate,
        })}
      >
        <h2
          className={cn('text-wrap font-bold font-inter text-[#697077] text-sm', {
            'text-[14px]': isBounceRate,
          })}
        >
          {title}
        </h2>
        {/* <Icons.Info className="min-w-[16px] min-h-[16px]" /> */}
      </div>
      <h3 className={cn('font-inter font-normal text-[#697077] text-xs')}>{subtitle}</h3>
    </div>
  )
}
