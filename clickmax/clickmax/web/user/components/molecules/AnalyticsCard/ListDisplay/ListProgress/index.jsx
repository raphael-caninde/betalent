import { Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'

export function ListProgress ({ averageRate }) {
  return (
    <div className="relative w-full mt-5">
      <div
        className="absolute flex flex-col gap-1 pb-1 -top-14"
        style={{ left: `${averageRate}%` }}
      >
        <p
          className={cn('text-[#101828] text-2xl font-semibold -ml-2', {
            '-ml-5': averageRate.toString().length > 1,
          })}
        >
          {averageRate}%
        </p>
        <Icons.Union />
      </div>
      <div
        className="w-full h-[16.41px] rounded-[20.51px]"
        style={{
          background: 'linear-gradient(to right, #FF0000, #E6E939, #88D02E)',
        }}
      />
    </div>
  )
}
