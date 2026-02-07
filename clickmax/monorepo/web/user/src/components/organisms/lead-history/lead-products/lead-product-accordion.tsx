import type { GetLeadPaymentsById2xxDataProductsItem } from '@clickmax/crm-sdk'
import * as Accordion from '@radix-ui/react-accordion'
import * as Avatar from '@radix-ui/react-avatar'
import { useTranslation } from 'react-i18next'
import StatusBadgeProduct, {
  type statusColorsProduct,
} from '@/components/atoms/status-badge-product'
import { ChevronRight } from '@/shared/ui/icons'
import { formatCurrency } from '@/utils/format-currency'
import { LeadProductAccordionTable } from './lead-product-accordion-table'

const InfoProduct = ({ title, children }: { title: string; children: React.ReactNode }) => {
  return (
    <div className="flex h-12 w-full items-center rounded-lg border border-[#ffffffb8] bg-[#ffffff7a] px-4 font-inter font-normal text-neutral-900 shadow-table-header">
      <p className="w-[150px] font-inter font-normal text-[#989EA4] text-sm capitalize">{title}</p>

      {children}
    </div>
  )
}

type LeadProductAccordionProps = {
  product: GetLeadPaymentsById2xxDataProductsItem
}

export const LeadProductAccordion = ({ product }: LeadProductAccordionProps) => {
  const { t: translations } = useTranslation()
  const t = translations('LeadHistory.Product.Accordion.header', { returnObjects: true })
  const t2 = translations('CreateProduct.TypeOfCharge', { returnObjects: true })

  return (
    <Accordion.Root className="w-full" type="multiple">
      <Accordion.AccordionItem
        value="item-1"
        className="group rounded-2xl p-4"
        style={{
          background:
            'linear-gradient(0deg, rgba(255, 255, 255, 0.16) 0%, rgba(255, 255, 255, 0.16) 100%), #F4F5F5',
        }}
      >
        <Accordion.AccordionTrigger className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2">
            <ChevronRight
              className="text-gray-900 transition-transform duration-300 ease-[cubic-bezier(0.87,_0,_0.13,_1)] group-data-[state=open]:rotate-90"
              aria-hidden
            />

            <div
              className="flex items-center justify-center rounded-2xl p-2"
              style={{
                background:
                  'radial-gradient(100% 100% at 100% 100%,rgba(212, 255, 0, 0.04) 0%, rgba(212, 255, 0, 0.00) 100%),rgba(0, 0, 0, 0.02)',
              }}
            >
              <Avatar.Root className="h-12 w-12 overflow-hidden rounded-lg border border-[#ffffff7a]">
                <Avatar.Image
                  className="h-full w-full object-cover"
                  src={product.product.name}
                  alt={product.product.name || ''}
                />
                <Avatar.Fallback
                  className="flex h-full w-full items-center justify-center bg-neutral-200 font-medium text-neutral-600 text-sm"
                  delayMs={100}
                >
                  {product.product.name?.substring(0, 2).toUpperCase() || ''}
                </Avatar.Fallback>
              </Avatar.Root>
            </div>

            <div className="flex flex-col gap-1">
              <h5 className="text-start font-inter font-semibold text-lg text-neutral-900">
                {product.product.name}
              </h5>
              <p className="text-start font-inter font-normal text-[#989EA4] text-xs">
                Total de {product.transactions.length} compras
              </p>
            </div>
          </div>
        </Accordion.AccordionTrigger>

        <Accordion.AccordionContent className="flex flex-col gap-[11px]">
          {product?.transactions.length > 0 && (
            <div className="mt-[16px] grid grid-cols-1 gap-[4px_16px] lg:grid-cols-2">
              <InfoProduct title={t.status}>
                <StatusBadgeProduct
                  status={product?.transactions[0]?.status as keyof typeof statusColorsProduct}
                />
              </InfoProduct>
              {product?.transactions[0]?.isRecurrent && product?.transactions[0]?.recurrence && (
                <InfoProduct title={t.periodicity}>
                  <div>{t2[product?.transactions[0]?.recurrence as keyof typeof t2]}</div>
                </InfoProduct>
              )}
              <InfoProduct title={t.code}>
                <p className="text-[#03A0F0] underline">{product?.transactions[0]?.shortenCode}</p>
              </InfoProduct>
              <InfoProduct title={t.number}>
                <div>{product?.transactions.length}</div>
              </InfoProduct>
              <InfoProduct title={t.value}>
                <div>{formatCurrency((product?.transactions[0]?.value || 0) / 100)}</div>
              </InfoProduct>
              <InfoProduct title={t.ltv}>
                <div>{formatCurrency((product.product.LTV || 0) / 100)}</div>
              </InfoProduct>
            </div>
          )}

          <LeadProductAccordionTable transactions={product?.transactions} />
        </Accordion.AccordionContent>
      </Accordion.AccordionItem>
    </Accordion.Root>
  )
}
