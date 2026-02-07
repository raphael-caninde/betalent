import Skeleton from '@/components/atoms/skeleton'

export function Loading() {
  return (
    <Skeleton.Generic className="flex w-full flex-col gap-4 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
      <div className="flex w-auto flex-1 flex-col">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Skeleton.Base className="h-10 w-[185px] rounded-full" />
            <Skeleton.Base className="h-10 w-[185px] rounded-full" />
          </div>
        </div>
      </div>

      <Skeleton.Base className="h-14 w-full rounded-lg bg-white" />

      <div className="flex flex-col gap-2">
        {[...Array(10)].map((e) => (
          <div
            key={e}
            className="rounded-xl bg-neutral-50/80 py-5 pr-7 pl-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.05),_0px_2px_3px_0px_rgba(60,68,77,0.04),_0px_4px_8px_-2px_rgba(60,68,77,0.04)] duration-300 ease-in-out"
          >
            <div className="flex items-center justify-between">
              <div className="flex min-w-[550px] flex-col gap-2">
                <Skeleton.Base className="h-4 w-[45px] rounded-full" />
                <Skeleton.Base className="h-4 w-[75px] rounded-full" />
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton.Base className="h-4 w-[45px] rounded-full" />
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton.Base className="h-4 w-[45px] rounded-full" />
                <Skeleton.Base className="h-4 w-[75px] rounded-full" />
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton.Base className="h-4 w-[45px] rounded-full" />
                <Skeleton.Base className="h-4 w-[75px] rounded-full" />
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton.Base className="h-4 w-[45px] rounded-full" />
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton.Base className="h-7 w-7 rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Skeleton.Generic>
  )
}
