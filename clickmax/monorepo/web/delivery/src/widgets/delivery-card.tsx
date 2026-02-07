import type { GetAllPurchasesDelivered2xxPurshasesItem } from '@clickmax/temis-sdk'
import { Button } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { typeProduct } from '@/constants/type-products'

interface DeliveryCardProps {
  product: GetAllPurchasesDelivered2xxPurshasesItem
}

export function DeliveryCard({ product }: DeliveryCardProps) {
  const { t: translations } = useTranslation()
  const t = translations('dashboard', { returnObjects: true })

  const navigate = useNavigate()

  return (
    <>
      <div className="hidden w-full max-w-[345px] flex-col overflow-hidden rounded-2xl bg-white shadow-[0px_0px_0px_4px_rgba(0,_0,_0,_0.04),_0px_1px_4px_0px_rgba(0,_0,_0,_0.16)] md:flex">
        <div className="hidden h-[280px] w-full overflow-hidden rounded-t-2xl md:block">
          <img src={product.thumbnail} alt={product.name} className="h-full w-full object-cover" />
        </div>

        <div className="flex flex-col items-start px-6 py-4">
          <span className="mb-2 rounded-full bg-[#F4F5F5] px-3 py-1.5 font-medium text-[#697077] text-xs uppercase tracking-wide">
            {translations(`dashboard.card.types.${product.type}`)}
          </span>

          <h3 className="mb-6 w-full truncate font-semibold text-[#1F2123] text-lg">
            {product.name}
          </h3>

          <div className="flex w-full items-center justify-center">
            <Button
              colorScheme="black"
              size="small"
              className="h-10 max-w-full border-[#0000/8] font-medium"
              onClick={() => void navigate({ to: `/dashboard/${product.id}` })}
            >
              Ver Detalhes
            </Button>
          </div>
        </div>
      </div>

      <div className="w-full overflow-hidden rounded-2xl bg-white shadow-[0px_0px_0px_4px_rgba(0,_0,_0,_0.04),_0px_1px_4px_0px_rgba(0,_0,_0,_0.16)] md:hidden">
        <div className="flex flex-col items-start gap-6 px-6 py-4">
          <div className="flex items-center gap-5">
            <div className="h-[90px] w-[90px] flex-shrink-0 overflow-hidden rounded-xl bg-white">
              <img
                src={product.thumbnail}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex max-w-[180px] flex-col items-start gap-2">
              <span className="mb-2 rounded-full bg-[#F4F5F5] px-3 py-1.5 font-medium text-[#697077] text-xs uppercase tracking-wide">
                {typeProduct[product?.type]}
              </span>

              <h3 className="w-full truncate font-semibold text-[#1F2123] text-lg">
                {product.name}
              </h3>
            </div>
          </div>

          <div className="flex w-full items-center justify-center">
            <Button
              colorScheme="black"
              size="small"
              className="h-10 max-w-full border-[#0000/8] font-medium"
              onClick={() => void navigate({ to: `/dashboard/${product.id}` })}
            >
              {t.buttonCard}
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
