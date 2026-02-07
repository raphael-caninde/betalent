import { createFileRoute } from '@tanstack/react-router'
import Skeleton from '@/components/atoms/skeleton'
import ExceededBanner from '@/components/molecules/exceeded-banner'
import Accordion from '@/components/organisms/products/accordion'
import NotFound from '@/components/organisms/products/not-found'
import useRouterHook from '@/hook/use-router'
import { useProductsQuery } from '@/services/products/use-products-query'
import { useUserQuery } from '@/services/user/use-user-query'

export const Route = createFileRoute('/_auth/$org/products/_products-layout/my-products/')({
  component: Products,
})

function Products() {
  const { projectId } = useRouterHook()

  const { data: products, isLoading: isProductsLoading } = useProductsQuery({
    projectId,
  })

  const { data: user, isLoading: isUserLoading } = useUserQuery()

  const isLoading = isProductsLoading || isUserLoading

  return (
    <div className="flex h-auto max-h-fit w-full flex-col gap-2 rounded-lg bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
      <ExceededBanner
        type="products"
        current={products?.length || 0}
        limit={user?.access?.features?.products || 0}
      />
      {isLoading || !products ? (
        <Skeleton.Table className="h-[400px] w-full rounded-[4px]" />
      ) : user?.profile.flags?.productEnabled && (products?.length ?? 0) > 0 ? (
        <Accordion items={products} />
      ) : (
        <NotFound />
      )}
    </div>
  )
}
