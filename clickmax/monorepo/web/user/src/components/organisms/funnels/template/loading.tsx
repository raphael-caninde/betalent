import Skeleton from '@/components/atoms/skeleton'

export function LoadingBody() {
  return (
    <div className="flex w-full flex-col gap-7 rounded-2xl bg-white p-6">
      <Skeleton.Base className="h-6 w-[225px] rounded-full" />

      <div className="grid w-full 3xl:grid-cols-6 grid-cols-2 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {[...Array(3)]
          .map((_, i) => `string${i + 1}`)
          .map((e) => (
            <Skeleton.Generic key={e} className="flex w-full flex-col bg-white">
              <Skeleton.Base className="h-64 w-full rounded-t-2xl" />

              <div className="flex gap-2 p-6">
                <Skeleton.Base className="h-5 w-[225px] rounded-full" />
              </div>
            </Skeleton.Generic>
          ))}
      </div>
    </div>
  )
}
