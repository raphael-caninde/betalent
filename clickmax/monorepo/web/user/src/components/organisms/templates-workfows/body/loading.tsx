import Skeleton from '@/components/atoms/skeleton'
import { cn } from '@/shared/lib/classnames'

export function Loading() {
  return (
    <div
      className={cn(
        'flex w-full flex-col gap-5 border border-transparent p-6 backdrop-blur-[10px] [background:_linear-gradient(rgba(255,_255,_255,_0.48),_rgba(255,_255,_255,_0.48))_padding-box,_linear-gradient(180deg,_rgba(255,_255,_255,_0.48)_0%,_rgba(255,_255,_255,_0.00)_100%)_border-box] sm:rounded-3xl sm:p-10',
      )}
    >
      <div className="flex flex-col gap-2 sm:gap-1">
        <div className="flex w-full flex-wrap items-center gap-1.5 md:gap-3">
          <Skeleton.Base className="h-4 w-5 rounded-full" />
          <Skeleton.Base className="h-4 w-16 rounded-full" />
          <Skeleton.Base className="h-4 w-16 rounded-full" />
        </div>
        <div className="flex min-h-[57px] w-full flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-2">
            <Skeleton.Base className="h-6 w-[40vw] rounded-lg" />
            <Skeleton.Base className="h-4 w-[20vw] rounded-lg" />
          </div>
        </div>
      </div>

      <div className="h-[1px] w-full bg-[#edefef]" />

      <div className="flex w-full flex-row gap-5">
        <div className="flex w-[40%] flex-col gap-8">
          <div className="flex items-center gap-4">
            <Skeleton.Base className="h-8 w-8 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton.Base className="h-4 w-[120px] rounded-lg" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton.Base className="h-6 w-[150px] rounded-lg" />
            <Skeleton.Base className="h-4 w-full rounded-lg" />
            <Skeleton.Base className="h-4 w-1/2 rounded-lg" />
          </div>
          <Skeleton.Base className="h-12 w-[160px] rounded-full" />
          <div className="flex flex-col gap-1">
            <Skeleton.Base className="h-5 w-[90px] rounded-lg" />
            <Skeleton.Base className="h-4 w-[60px] rounded-lg" />
          </div>
        </div>

        <div className="flex h-[50vh] w-[60%] overflow-hidden rounded-2xl bg-white">
          <Skeleton.Base className="h-full w-full rounded-lg" />
        </div>
      </div>
    </div>
  )
}
