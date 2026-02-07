import { Skeleton } from '@clickmax/ui'
import { createFileRoute, useNavigate, useParams } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useTranslation } from 'react-i18next'
import { typeProduct } from '@/constants/type-products'
import { temisRepository } from '@/shared/api/temis-repository'
import { ArrowLeft } from '@/shared/ui/icons/arrow-left'
import LayoutContainer from '@/shared/ui/layout-container'
import { formatCurrency } from '@/utils/format-currency'
import { CardEvent } from '@/widgets/deliverable-cards/card-event'
import { CardFile } from '@/widgets/deliverable-cards/card-file'
import { CardLink } from '@/widgets/deliverable-cards/card-link'
import { CardMembership } from '@/widgets/deliverable-cards/card-membership'

export const Route = createFileRoute('/_auth/_layout/dashboard/$id')({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('productDetails', { returnObjects: true })

  const navigate = useNavigate()
  const params = useParams({ strict: false })

  const { data, isLoading } = temisRepository.useGetDeliverablesByTransaction(params.id)

  function ArrowBackTitle() {
    return (
      <button
        type="button"
        onClick={() => void navigate({ to: '/dashboard' })}
        className="flex cursor-pointer items-center gap-2 border-none bg-transparent p-0 text-[#1F2123] text-lg"
        style={{ background: 'none', border: 'none' }}
      >
        <ArrowLeft />
        {t.buttonBack}
      </button>
    )
  }

  if (isLoading) {
    return <Skeleton />
  }

  return (
    <LayoutContainer title={<ArrowBackTitle />}>
      <div className="flex flex-col gap-11 md:flex-row md:rounded-3xl md:px-7 md:py-10 md:[background:_linear-gradient(180deg,_#FAFAFA_0%,_#FFF_100%)]">
        <div className="hidden h-[260px] w-[260px] flex-shrink-0 overflow-hidden rounded-xl bg-white md:block">
          <img
            src={data?.product.thumbnail}
            alt={data?.product.name}
            className="aspect-square h-full max-w-full object-cover"
          />
        </div>

        <div className="flex w-full flex-col gap-12">
          <div className="flex flex-col items-start md:hidden">
            <div className="mb-5 flex items-start gap-5">
              <div className="h-[100px] w-[100px] flex-shrink-0 overflow-hidden rounded-xl bg-white">
                <img
                  src={data?.product.thumbnail}
                  alt={data?.product.name}
                  className="aspect-square h-full max-w-full object-cover"
                />
              </div>

              <div>
                <span className="mb-2 rounded-full bg-[rgba(0,0,0,0.04)] px-3 py-1.5 font-medium text-[#697077] text-xs uppercase tracking-wide">
                  {typeProduct[data?.product.type!]}
                </span>

                <h1 className="mb-5 break-words font-bold font-plus-jakarta-sans text-[#1F2123] text-xl md:text-5xl">
                  {data?.product.name}
                </h1>
              </div>
            </div>

            <p className="mb-5 font-inter text-[#60646C] text-sm">{data?.product.description}</p>

            <p className="mb-5 font-inter text-[#60646C] text-xs">
              {t.supportMessage}{' '}
              <a
                href={`mailto:${data?.product.supportEmail}`}
                className="text-[#03A0F0] italic underline"
              >
                {data?.product.supportEmail}
              </a>
            </p>
          </div>

          <div className="hidden flex-col items-start md:flex">
            <span className="mb-2 rounded-full bg-[#F4F5F5] px-3 py-1.5 font-medium text-[#697077] text-xs uppercase tracking-wide">
              {typeProduct[data?.product.type!]}
            </span>

            <h1 className="mb-5 font-bold font-plus-jakarta-sans text-[#1F2123] text-xl md:text-5xl">
              {data?.product.name}
            </h1>

            <p className="mb-5 font-inter text-[#60646C] text-sm">{data?.product.description}</p>

            <p className="mb-5 font-inter text-[#60646C] text-xs">
              * Em caso de dúvida, entre em contato com o produtor pelo email{' '}
              <a
                href={`mailto:${data?.product.supportEmail}`}
                className="text-[#03A0F0] italic underline"
              >
                {data?.product.supportEmail}
              </a>
            </p>
          </div>

          <div className="flex flex-col gap-5">
            <h2 className="font-bold font-plus-jakarta-sans text-2xl text-[#1F2123]">
              {t.deliverable.title}
            </h2>

            <div className="flex flex-col gap-2">
              {data?.deliverables.map((deliverable) => {
                switch (deliverable.category) {
                  case 'file':
                    return <CardFile key={deliverable.id} deliverableFile={deliverable} />
                  case 'link':
                    return <CardLink key={deliverable.id} deliverableLink={deliverable} />
                  case 'event':
                    return <CardEvent key={deliverable.id} deliverableEvent={deliverable} />

                  case 'membership':
                    return (
                      <CardMembership key={deliverable.id} deliverableMembership={deliverable} />
                    )
                  default:
                    return null
                }
              })}
            </div>
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <h2 className="font-bold font-plus-jakarta-sans text-[#1F2123] text-xl">
                {t.transaction.title}
              </h2>
              <p className="font-inter text-[#3A3D41] text-xs">{t.transaction.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-lg border border-[#00000014] bg-[#FAFAFA] px-8 py-6 md:grid-cols-2">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h4 className="font-bold font-inter text-[#565C61] text-xs">
                    {t.transaction.details.transactionCode}
                  </h4>
                  <span className="font-inter text-[#3A3D41] text-xs">
                    {data?.transaction.shortenCode}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h4 className="font-bold font-inter text-[#565C61] text-xs">
                    {t.transaction.details.productName}
                  </h4>
                  <span className="font-inter text-[#3A3D41] text-xs">
                    {data?.transaction.offerName}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h4 className="font-bold font-inter text-[#565C61] text-xs">
                    {t.transaction.details.seller}
                  </h4>
                  <span className="font-inter text-[#3A3D41] text-xs">
                    {data?.transaction.seller}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h4 className="font-bold font-inter text-[#565C61] text-xs">
                    {t.transaction.details.email}
                  </h4>
                  <span className="font-inter text-[#3A3D41] text-xs">
                    <a href={`mailto:${data?.transaction.supportEmail}`} className="text-[#03A0F0]">
                      {data?.transaction.supportEmail}
                    </a>
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1">
                  <h4 className="font-bold font-inter text-[#565C61] text-xs">
                    {t.transaction.details.value}
                  </h4>
                  <span className="font-inter text-[#3A3D41] text-xs">
                    {formatCurrency(data?.transaction.amount! / 100)}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h4 className="font-bold font-inter text-[#565C61] text-xs">
                    {t.transaction.details.purchaseData}
                  </h4>
                  <span className="font-inter text-[#3A3D41] text-xs">
                    {format(data?.transaction?.createdAt!, 'dd/MM/yyyy HH:mm')}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h4 className="font-bold font-inter text-[#565C61] text-xs">
                    {t.transaction.details.paymentDate}
                  </h4>
                  <span className="font-inter text-[#3A3D41] text-xs">
                    {format(data?.transaction?.paymentDate!, 'dd/MM/yyyy HH:mm')}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <h4 className="font-bold font-inter text-[#565C61] text-xs">
                    {t.transaction.details.refundDeadline}
                  </h4>
                  <span className="font-inter text-[#3A3D41] text-xs">
                    {format(data?.transaction?.refundDeadline!, 'dd/MM/yyyy HH:mm')}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </LayoutContainer>
  )
}
