import Skeleton from '@/components/atoms/skeleton'

export function LoadingTable() {
  const loadingRows = [...Array(8)]
    .map((_, i) => `string${i + 1}`)
    .map((e) => (
      <Skeleton.Generic
        key={e}
        className="flex items-center justify-between gap-1 rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)]"
      >
        <Skeleton.Base className="h-6 w-full rounded-2xl" />
      </Skeleton.Generic>
    ))

  return (
    <div className="flex w-full flex-col gap-4 rounded-2xl px-12 py-8 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
      {loadingRows}
    </div>
  )
}
