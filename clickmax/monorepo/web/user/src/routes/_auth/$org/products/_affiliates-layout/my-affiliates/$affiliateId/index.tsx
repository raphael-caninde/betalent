import { Skeleton } from '@clickmax/ui'
import { createFileRoute, useLocation, useParams } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PaginationStates from '@/components/molecules/pagination-states'
import Table from '@/components/molecules/table'
import { useAffiliateSalesHistoryQuery } from '@/services/affiliates/use-affiliates-query'
import { formatCurrency } from '@/utils/format-currency'

export const Route = createFileRoute(
  '/_auth/$org/products/_affiliates-layout/my-affiliates/$affiliateId/',
)({
  component: AffiliatesId,
})

function AffiliatesId() {
  const { t: translations } = useTranslation()
  const t = translations('AffiliateDetails.Body', { returnObjects: true })

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const params = useParams({ strict: false })

  const affiliateId = params?.affiliateId

  const location = useLocation()

  const query = new URLSearchParams(location.search)

  const projectId = query.get('projectId') || ''

  const { data, isPending } = useAffiliateSalesHistoryQuery(projectId, affiliateId)

  const rows = data?.transactions?.data.map((transaction) => [
    {
      item: <p className="font-medium text-black-base text-sm capitalize">{transaction?.date}</p>,
    },
    {
      item: (
        <div className="w-full min-w-[350px]">
          <p className="font-medium text-black-base text-sm">{transaction?.buyerName}</p>
          <p className="font-medium text-gray-500 text-sm">{transaction?.buyerEmail}</p>
        </div>
      ),
    },
    {
      item: <p className="font-medium text-black-base text-sm capitalize">{transaction?.status}</p>,
    },
    {
      item: (
        <p className="font-medium text-black-base text-sm capitalize">{transaction?.offerName}</p>
      ),
    },
    {
      item: <p className="font-medium text-black-base text-sm">{transaction?.utmSource}</p>,
    },
    {
      item: (
        <p className="font-medium text-black-base text-sm">
          {formatCurrency(transaction?.value / 100 || 0)}
        </p>
      ),
    },
    {
      item: (
        <p className="font-medium text-black-base text-sm">
          {formatCurrency(transaction?.netValue / 100 || 0)}
        </p>
      ),
    },
  ])

  if (isPending) {
    return (
      <div className="flex w-full items-center justify-center">
        <Skeleton />
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col gap-8">
      <div className="flex w-full items-center justify-between p-6">
        <div className="flex flex-col gap-2">
          <p className="font-semibold text-2xl text-black-base">
            {t.affiliate} {data?.projectAffiliationInfo?.affiliateName}
          </p>
          <span className="flex gap-2 font-bold text-black-base text-sm">
            {t.project}
            <p className="font-medium">{data?.projectAffiliationInfo?.projectName}</p>
          </span>
        </div>
        <div className="flex gap-8">
          <div className="flex flex-col gap-2">
            <p className="font-medium text-black-base text-sm">{t.salesTotal}</p>
            <p className="font-semibold text-2xl text-black-base">
              {data?.projectAffiliationInfo?.numberOfSales}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <p className="font-medium text-black-base text-sm">{t.totalSales}</p>
            <p className="font-semibold text-2xl text-black-base">
              {formatCurrency((data?.projectAffiliationInfo?.totalSalesAmount ?? 0) / 100)}
            </p>
          </div>
        </div>
      </div>
      <div className="cm-box h-auto max-h-fit px-0">
        <div className="border-b px-5 pb-5">
          <p className="font-semibold text-black-base text-lg">{t.list}</p>
        </div>
        {data?.transactions?.data && data?.transactions?.data.length > 0 && (
          <>
            <Table rows={rows || []} />
            <PaginationStates
              page={page}
              perPage={perPage}
              onChangePage={(pages) => setPage(pages)}
              onChangePerPage={(perPages) => setPerPage(perPages)}
              limitPages={data?.transactions?.meta.countPages}
            />
          </>
        )}
      </div>
    </div>
  )
}
