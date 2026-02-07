import * as IconPhosphor from '@phosphor-icons/react'
import { useTranslation } from 'react-i18next'
import Skeleton from '@/components/atoms/skeleton'
import Card from '@/components/molecules/card'
import { useGetLeadProductsByIdQuery } from '@/services/crm/use-crm-query'
import { formatCurrency } from '@/utils/format-currency'
import { LeadProductAccordion } from './lead-product-accordion'

interface LeadProductsProps {
  leadId?: string
}

const EmptyProducts = () => (
  <div className="flex h-[300px] flex-col items-center justify-center gap-4">
    <img
      className="h-auto w-full max-w-[147px] pb-2"
      src="/images/empty-state.webp"
      alt="Empty State"
    />

    <p className="font-inter font-medium text-lg text-neutral-900 leading-[140%]">
      Este usuário ainda não possui Histórico de Compras.
    </p>
  </div>
)

export const LeadProducts = ({ leadId }: LeadProductsProps) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Product', { returnObjects: true })

  const { data, isLoading } = useGetLeadProductsByIdQuery(leadId || '')

  const leadData = data?.data

  return (
    <div>
      {isLoading ? (
        <Skeleton.Cards repeat={4} className="h-[118px] w-full max-w-[462px] rounded-[4px]" />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-4 2xl:flex-nowrap">
            <Card
              title={t.cards.product}
              value={leadData?.qtdProducts || 0}
              icon={<IconPhosphor.Browser width={16} height={16} />}
              className="flex items-center justify-between gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur"
            />
            <Card
              title={t.cards.purchases}
              value={leadData?.qtdTransactions || 0}
              icon={<IconPhosphor.Browser width={16} height={16} />}
              className="flex items-center justify-between gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur"
            />
            <Card
              title={t.cards.ltv}
              value={formatCurrency((leadData?.LTV || 0) / 100)}
              icon={<IconPhosphor.Browser width={16} height={16} />}
              className="flex items-center justify-between gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur"
            />
            <Card
              title={t.cards.ticket}
              value={formatCurrency((leadData?.avgTicket || 0) / 100)}
              icon={<IconPhosphor.Browser width={16} height={16} />}
              className="flex items-center justify-between gap-1 overflow-hidden rounded-2xl bg-white/[72%] p-6 shadow-[0px_0px_0px_2px_rgba(0,0,0,0.04),_0px_1px_1px_0px_rgba(0,0,0,0.02),_0px_4px_8px_-2px_rgba(0,0,0,0.04),_0px_2px_3px_0px_rgba(0,0,0,0.02),_inset_0px_2px_0px_0px_rgba(255,255,255,0.02)] backdrop-blur-blur"
            />
          </div>

          <div className="flex flex-col gap-4">
            <h3 className="font-bold font-plus-jakarta-sans text-[#1C2024] text-xl leading-[120%]">
              {t.history}
            </h3>

            {isLoading && (
              <div className="flex flex-col gap-4">
                <Skeleton.Table className="h-[96px] w-full rounded-2xl" />
                <Skeleton.Table className="h-[96px] w-full rounded-2xl" />
                <Skeleton.Table className="h-[96px] w-full rounded-2xl" />{' '}
                <Skeleton.Table className="h-[96px] w-full rounded-2xl" />{' '}
                <Skeleton.Table className="h-[96px] w-full rounded-2xl" />
              </div>
            )}

            {leadData?.products.length === 0 && <EmptyProducts />}

            {leadData?.products?.map((leadProductItem) => (
              <LeadProductAccordion key={leadProductItem.product.id} product={leadProductItem} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
