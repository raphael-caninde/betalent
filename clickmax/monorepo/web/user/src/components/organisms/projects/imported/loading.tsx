import Skeleton from '@/components/atoms/skeleton'

export function Loading() {
  return (
    <Skeleton.Generic className="flex w-full flex-col gap-4 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
      <Skeleton.Base className="h-14 w-full rounded-lg bg-white" />
      <div className="flex flex-col gap-2">
        {[...Array(10)].map((e) => (
          <div key={e} className="flex w-full flex-row gap-2">
            <div className="rounded-xl bg-neutral-50/80 p-4 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.05),_0px_2px_3px_0px_rgba(60,68,77,0.04),_0px_4px_8px_-2px_rgba(60,68,77,0.04)] duration-300 ease-in-out">
              <div className="flex w-[580px] items-center justify-between">
                <div className="flex flex-row items-center gap-2">
                  <Skeleton.Base className="h-12 w-12 rounded-lg" />
                  <Skeleton.Base className="h-4 w-[75px] rounded-full" />
                </div>
                <Skeleton.Base className="h-8 w-8 rounded-full" />
              </div>
            </div>

            <div className="w-full rounded-xl bg-neutral-50/80 p-4 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.05),_0px_2px_3px_0px_rgba(60,68,77,0.04),_0px_4px_8px_-2px_rgba(60,68,77,0.04)] duration-300 ease-in-out">
              <div className="flex h-full w-full flex-row items-center justify-between">
                <Skeleton.Base className="h-4 w-[75px] rounded-lg" />
                <Skeleton.Base className="h-4 w-[75px] rounded-full" />
                <Skeleton.Base className="h-4 w-[75px] rounded-full" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </Skeleton.Generic>
  )
}
