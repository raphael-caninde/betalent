import Skeleton from '@/components/atoms/skeleton'
import { cn } from '@/shared/lib/classnames'

function HeaderGrapichItem({ className }: { className?: string }) {
  return (
    <div className={cn('relative flex h-full flex-col justify-between', className)}>
      <div className="-top-[3.5px] -bottom-[5px] -right-[3px] justify-items absolute flex h-full w-[1.50px] flex-col items-center">
        <div className="-translate-x-1/2 absolute top-0 left-1/2 min-h-1.5 min-w-1.5 self-stretch rounded-full bg-[#F0F0F3]" />
        <div className="h-full w-full rounded-full bg-[#F0F0F3]" />
      </div>

      <div className="flex flex-col gap-2 p-4 sm:p-8">
        <Skeleton.Base className="h-3 w-6 rounded-full" />
        <Skeleton.Base className="h-5 w-[125px] rounded-full" />
      </div>
    </div>
  )
}

function DetailsGrapichItem() {
  return (
    <div className="flex flex-col items-stretch gap-4">
      <HeaderGrapichItem className="flex sm:hidden" />

      <div className="flex h-full gap-4 px-4 sm:p-8">
        {[...Array(2)]
          .map((_, i) => `string${i + 1}`)
          .map((e) => (
            <div key={e} className="flex h-full flex-1 flex-col">
              <div className="inline-flex flex-1 flex-col items-start justify-center gap-1 overflow-hidden rounded-xl bg-[#FCFCFD]/90 px-6 py-4 bg-blend-color-burn shadow-[0px_0px_0px_1px_rgba(60,68,77,0.04),_0px_0.75px_0.75px_0px_rgba(60,68,77,0.04),_0px_2px_3px_0px_rgba(60,68,77,0.03),_0px_4px_8px_-2px_rgba(60,68,77,0.03),_inset_-1px_-1px_0px_0px_rgba(255,255,255,0.80)] backdrop-blur-sm">
                <Skeleton.Base className="h-3 w-[40%] rounded-full" />
                <Skeleton.Base className="h-3 w-[100%] rounded-full" />
              </div>

              <div className="-mt-5 mx-0.5 flex items-center justify-center gap-1.5 rounded-xl bg-[#FCFCFD]/90 px-3 pt-8 pb-3 shadow-[0px_0px_0px_1px_rgba(60,68,77,0.04),_0px_0.75px_0.75px_0px_rgba(60,68,77,0.04),_0px_2px_3px_0px_rgba(60,68,77,0.03),_0px_4px_8px_-2px_rgba(60,68,77,0.03),_inset_-1px_-1px_0px_0px_rgba(255,255,255,0.80)]">
                <Skeleton.Base className="h-3 w-[60%] rounded-full" />
                <Skeleton.Base className="h-2 w-2 rounded-full" />
              </div>
            </div>
          ))}
      </div>
    </div>
  )
}

export function LoadingFunnelAnalytics() {
  return (
    <Skeleton.Generic className="flex w-full flex-col overflow-hidden rounded-2xl shadow-[inset_0px_-3px_0px_0px_rgba(255,255,255,1.00)] outline outline-[#F0F0F3] outline-[1.50px] outline-offset-[-1.50px] sm:flex-row">
      <div className="flex w-auto flex-1 flex-col">
        <div className="flex items-center justify-between p-6">
          <div className="flex items-center gap-4">
            <Skeleton.Base className="h-2 w-2 rounded-full" />
            <Skeleton.Base className="h-5 w-[185px] rounded-full" />
          </div>

          <div className="flex items-center gap-4">
            <Skeleton.Generic className="flex items-center gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-2">
              <Skeleton.Base className="h-4 w-[95px] rounded-full" />
              <Skeleton.Base className="h-4 w-4 rounded-full" />
            </Skeleton.Generic>
            <Skeleton.Generic className="flex items-center gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-2">
              <Skeleton.Base className="h-4 w-[145px] rounded-full" />
              <Skeleton.Base className="h-4 w-4 rounded-full" />
            </Skeleton.Generic>
          </div>
        </div>

        <div className="flex flex-col border-[#F0F0F3] border-t-[1.50px] bg-gradient-to-r from-[#F6FBF6] to-[#FBFBFC]">
          <div className="hidden sm:grid sm:grid-cols-3">
            {[...Array(3)]
              .map((_, i) => `string${i + 1}`)
              .map((e) => (
                <HeaderGrapichItem key={e} />
              ))}
          </div>

          <div className="relative flex h-72 w-full">
            <Skeleton.Base className="-translate-y-1/2 absolute top-1/2 h-10 w-full" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-0">
            {[...Array(3)]
              .map((_, i) => `string${i + 1}`)
              .map((e) => (
                <DetailsGrapichItem key={e} />
              ))}
          </div>
        </div>
      </div>

      <div className="flex w-full max-w-96 p-4 sm:p-6 sm:pl-0">
        <div className="flex w-full flex-col gap-6 rounded-2xl p-4 shadow-[inset_2px_5px_0px_-2px_rgba(253,255,251,0.80)] outline outline-1 outline-zinc-200 outline-offset-[-1px] backdrop-blur-blur [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa] sm:px-6 sm:py-5">
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-2">
              <Skeleton.Base className="h-6 w-[145px] rounded-full" />
              <Skeleton.Base className="h-4 w-[75px] rounded-full" />
            </div>
            <Skeleton.Base className="h-7 w-7 rounded-full" />
          </div>

          <Skeleton.Base className="h-4 w-full rounded-full" />

          <div className="flex flex-col gap-3">
            <div className="rounded-xl bg-neutral-50/80 py-5 pr-7 pl-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.05),_0px_2px_3px_0px_rgba(60,68,77,0.04),_0px_4px_8px_-2px_rgba(60,68,77,0.04)] duration-300 ease-in-out">
              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-2">
                  <Skeleton.Base className="h-4 w-[75px] rounded-full" />
                  <Skeleton.Base className="h-4 w-[45px] rounded-full" />
                </div>
                <Skeleton.Base className="h-7 w-7 rounded-full" />
              </div>

              <div className="flex flex-col gap-5">
                <div className="mt-[38px] grid h-20 grid-cols-6">
                  <Skeleton.Base className="mx-auto h-full w-3 rounded-full" />
                  <Skeleton.Base className="mx-auto h-full w-3 rounded-full" />
                  <Skeleton.Base className="mx-auto h-full w-3 rounded-full" />
                  <Skeleton.Base className="mx-auto h-full w-3 rounded-full" />
                  <Skeleton.Base className="mx-auto h-full w-3 rounded-full" />
                  <Skeleton.Base className="mx-auto h-full w-3 rounded-full" />
                </div>
                <div className="grid grid-cols-6">
                  <Skeleton.Base className="mx-auto h-2 w-[25px] rounded-full" />
                  <Skeleton.Base className="mx-auto h-2 w-[25px] rounded-full" />
                  <Skeleton.Base className="mx-auto h-2 w-[25px] rounded-full" />
                  <Skeleton.Base className="mx-auto h-2 w-[25px] rounded-full" />
                  <Skeleton.Base className="mx-auto h-2 w-[25px] rounded-full" />
                  <Skeleton.Base className="mx-auto h-2 w-[25px] rounded-full" />
                </div>
              </div>
            </div>

            {[...Array(3)]
              .map((_, i) => `string${i + 1}`)
              .map((e) => (
                <div
                  key={e}
                  className="rounded-xl bg-neutral-50/80 py-5 pr-7 pl-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.05),_0px_2px_3px_0px_rgba(60,68,77,0.04),_0px_4px_8px_-2px_rgba(60,68,77,0.04)] duration-300 ease-in-out"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-2">
                      <Skeleton.Base className="h-4 w-[75px] rounded-full" />
                      <Skeleton.Base className="h-4 w-[45px] rounded-full" />
                    </div>
                    <Skeleton.Base className="h-7 w-7 rounded-full" />
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </Skeleton.Generic>
  )
}

export function LoadingRecentActivities() {
  return (
    <Skeleton.Generic className="flex w-full flex-col overflow-hidden rounded-2xl shadow-[inset_0px_-3px_0px_0px_rgba(255,255,255,1.00)] outline outline-[#F0F0F3] outline-[1.50px] outline-offset-[-1.50px]">
      <div className="flex w-full items-center justify-between p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <Skeleton.Base className="h-8 w-8 rounded-full" />
          <Skeleton.Base className="h-5 w-[185px] rounded-full" />
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <Skeleton.Base className="h-8 w-8 rounded-full" />
          <Skeleton.Base className="h-8 w-8 rounded-full" />
          <div className="flex items-center gap-4">
            <Skeleton.Base className="h-5 w-[115px] rounded-full" />
            <Skeleton.Base className="h-8 w-8 rounded-full" />
          </div>
        </div>
      </div>
      <div className="flex h-auto w-auto flex-1 items-stretch gap-2 overflow-x-scroll px-6 py-0.5 [-ms-overflow-style:_none] [scrollbar-width:_none] sm:px-8">
        {[...Array(10)]
          .map((_, i) => `string${i + 1}`)
          .map((e) => (
            <div
              key={e}
              className="flex h-full min-w-[240px] flex-col items-start justify-start gap-6 rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm sm:min-w-[300px]"
            >
              <div className="flex w-full items-center justify-between">
                <Skeleton.Base className="h-8 w-8 rounded-full" />
                <Skeleton.Base className="h-8 w-8 rounded-full" />
              </div>

              <div className="flex flex-col gap-1">
                <Skeleton.Base className="h-5 w-[135px] rounded-full" />
                <Skeleton.Base className="h-5 w-[185px] rounded-full" />
              </div>

              <div className="-outline-offset-2 flex w-full flex-col items-start gap-2 rounded-2xl border-2 border-transparent bg-[#000]/[2%] p-4 outline outline-2 outline-transparent sm:flex-row sm:items-center">
                <Skeleton.Base className="h-8 min-w-8 rounded-full" />
                <div className="flex flex-col gap-1">
                  <Skeleton.Base className="h-5 w-[95px] rounded-full" />
                  <Skeleton.Base className="h-5 w-[155px] rounded-full" />
                </div>
              </div>
            </div>
          ))}
      </div>
    </Skeleton.Generic>
  )
}
