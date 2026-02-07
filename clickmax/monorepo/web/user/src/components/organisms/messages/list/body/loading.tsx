import Skeleton from '@/components/atoms/skeleton'

export function LoadingFilter() {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <Skeleton.Generic className="flex items-center gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-2">
          <Skeleton.Base className="h-6 w-[173px] rounded-full" />
          <Skeleton.Base className="h-4 w-4 rounded-full" />
        </Skeleton.Generic>
        <Skeleton.Generic className="flex items-center gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-2">
          <Skeleton.Base className="h-6 w-[173px] rounded-full" />
          <Skeleton.Base className="h-4 w-4 rounded-full" />
        </Skeleton.Generic>
      </div>
      <Skeleton.Generic className="flex items-center gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-2">
        <Skeleton.Base className="h-4 w-4 rounded-full" />
        <Skeleton.Base className="h-6 w-[320px] rounded-full" />
      </Skeleton.Generic>
    </div>
  )
}

export function LoadingAnalytics() {
  return [...Array(3)]
    .map((_, i) => `string${i + 1}`)
    .map((e) => (
      <Skeleton.Generic
        key={e}
        className="flex items-center justify-between gap-1 rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)]"
      >
        <div className="flex flex-col gap-1">
          <Skeleton.Base className="h-6 w-[65px] rounded-full" />
          <Skeleton.Base className="h-6 w-[125px] rounded-full" />
        </div>

        <Skeleton.Base className="h-9 w-9 rounded-full" />
      </Skeleton.Generic>
    ))
}

export function LoadingBody() {
  return <Skeleton.Table className="mt-8 h-[600px] w-full max-w-[1436px] rounded-[4px]" />
}

export function LoadingStates() {
  return (
    <div className="flex w-full justify-between">
      <div className="flex items-center gap-3">
        <Skeleton.Base className="h-4 w-[225px] rounded-full" />

        <div className="flex items-center gap-2 px-2 py-1">
          <Skeleton.Base className="h-4 w-[55px] rounded-full" />
          <Skeleton.Base className="h-4 w-4 rounded-full" />
        </div>
      </div>

      <div className="flex items-center gap-4 px-2 py-1">
        <Skeleton.Base className="h-4 w-4 rounded-full" />
        <div className="flex items-center gap-2">
          <Skeleton.Base className="h-6 w-6 rounded-lg" />
          <Skeleton.Base className="h-6 w-6 rounded-lg" />
          <Skeleton.Base className="h-6 w-6 rounded-lg" />
        </div>
        <Skeleton.Base className="h-4 w-4 rounded-full" />
      </div>
    </div>
  )
}
