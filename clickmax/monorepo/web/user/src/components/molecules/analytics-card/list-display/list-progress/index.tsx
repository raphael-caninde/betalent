import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'

interface ListProgressProps {
  averageRate: number
}

export function ListProgress({ averageRate }: ListProgressProps) {
  return (
    <div className="relative mt-5 w-full">
      <div
        className="absolute top-[-47px] flex flex-col gap-1 pb-1"
        style={{ left: `${averageRate}%` }}
      >
        <p
          className={cn('-ml-2 font-bold font-plus-jakarta-sans text-[#3A3D41] text-xl', {
            '-ml-5': averageRate.toString().length > 1,
          })}
        >
          {averageRate}%
        </p>
        <Icons.ArrowDownMini />
      </div>
      <div className="h-[8px] w-full rounded-2xl bg-[repeating-linear-gradient(-48deg,_#80838D30,_#80838D30_1.7px,_transparent_1.7px,_transparent_4.5px)]">
        <div
          className="h-full rounded-2xl bg-gradient-to-r from-[#84DDDB] via-[#89E1AF] to-[#B5ED7A] transition-width duration-300 ease-in-out"
          style={{ width: `${averageRate}%` }}
        />
      </div>
    </div>
  )
}
