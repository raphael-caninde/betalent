import Icons from '@/components/atoms/icons'
import Skeleton from '@/components/atoms/skeleton'

export default function Loading() {
  return (
    <div className="flex w-full flex-col gap-4 rounded-3xl bg-white p-12">
      <div className="flex w-full flex-col gap-5 border border-transparent backdrop-blur-[10px] [background:_linear-gradient(rgba(255,_255,_255,_0.48),_rgba(255,_255,_255,_0.48))_padding-box,_linear-gradient(180deg,_rgba(255,_255,_255,_0.48)_0%,_rgba(255,_255,_255,_0.00)_100%)_border-box] sm:rounded-3xl">
        {/* Breadcrumb Skeleton */}
        <div className="flex w-full flex-wrap items-center gap-1.5 md:gap-3">
          <div className="flex items-center gap-2">
            <Icons.Stack fill="#60646C" />
            <span className="font-inter font-normal text-[#DEE0E2] text-xs leading-normal">
              {'/'}
            </span>
            <Skeleton.Generic className="h-3 w-16 animate-pulse rounded bg-gray-200" />
          </div>
        </div>
        <div className="flex w-full flex-col flex-wrap items-start justify-between gap-4 sm:flex-row sm:items-center sm:gap-2 md:min-h-[57px]">
          <div className="flex w-full flex-col items-start gap-2 sm:w-auto">
            <Skeleton.Generic className="h-8 w-40 animate-pulse rounded bg-gray-200" />
          </div>
          <Skeleton.Generic className="h-10 w-10 animate-pulse rounded-full bg-gray-200" />
        </div>
        <hr className="w-full" />
      </div>

      <div className="flex w-full gap-4">
        {/* Coluna principal com os cards */}
        <div className="flex w-full flex-col gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton.Generic key={i} className="h-[263px] w-full rounded-2xl bg-gray-200" />
          ))}
        </div>
        {/* Coluna lateral com cards de compartilhamento e analytics */}
        <div className="relative z-0 flex w-full min-w-[350px] max-w-[400px] flex-col gap-8 self-start rounded-2xl bg-[#EFF1F2CC] p-6">
          <div className="absolute inset-0 z-[-1] overflow-hidden rounded-2xl">
            <div className="absolute right-0 bottom-0 left-0 h-full bg-gradient-to-b from-transparent to-[#EFF1F2]" />
            <div className="absolute right-0 bottom-0 left-0 h-full after:absolute after:inset-0 after:scale-x-[1.5] after:bg-[radial-gradient(circle_at_bottom,_rgba(212,255,0,0.12)_0%,_transparent_70%)]" />
          </div>
          <Skeleton.Generic className="h-[180px] w-full rounded-xl bg-[#EFF1F24D]" />
          <Skeleton.Generic className="h-[160px] w-full rounded-xl bg-[#EFF1F24D]" />
        </div>
      </div>
    </div>
  )
}
