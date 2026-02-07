import { Button, EmptyBox, Skeleton } from '@clickmax/ui'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import PaginationStates from '@/components/molecules/pagination-states'
import Table from '@/components/molecules/table'
import { usePendingRequestsQuery } from '@/services/affiliates/use-affiliates-query'
import { openViewDetailsDrawer } from '@/store/drawers/open-drawers'
import { openAcceptAffiliateModal, openRejectAffiliateModal } from '@/store/modals/open-modals'

export const Route = createFileRoute(
  '/_auth/$org/products/_affiliates-layout/affiliation-requests/',
)({
  component: AffiliationRequests,
})

function AffiliationRequests() {
  const { t: translations } = useTranslation()
  const t = translations('AffiliatesRequests', { returnObjects: true })
  const table = translations('AffiliatesRequests.Table', {
    returnObjects: true,
  })

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const { data: listAllRequests, isPending } = usePendingRequestsQuery()

  const rows = listAllRequests?.data?.map((affiliate) => [
    {
      item: (
        <div className="w-full min-w-[350px]">
          <p className="font-medium text-black-base text-sm">{affiliate?.affiliateName}</p>
          <p className="font-medium text-gray-500 text-sm">{affiliate?.email}</p>
        </div>
      ),
    },
    {
      item: (
        <p className="font-medium text-black-base text-sm capitalize">{affiliate?.projectName}</p>
      ),
    },
    {
      item: <p className="font-medium text-black-base text-sm">{affiliate?.commission}%</p>,
    },
    {
      item: <p className="font-medium text-black-base text-sm">{affiliate?.date}</p>,
    },
    {
      item: (
        <div className="flex items-center justify-center gap-5">
          <button
            type="button"
            className="min-w-max cursor-pointer font-semibold text-[#03a0f0] text-xs"
            onClick={() => void openViewDetailsDrawer({ affiliate })}
          >
            {t.viewDetails}
          </button>
          <Button
            className="min-w-[88px]"
            variant="outlined"
            onClick={() => void openRejectAffiliateModal({ affiliate })}
          >
            {t.reject}
          </Button>
          <Button
            className="min-w-[100px]"
            onClick={() => void openAcceptAffiliateModal({ affiliate })}
          >
            {t.accept}
          </Button>
        </div>
      ),
    },
  ])

  const columns = [
    {
      column: <p className="font-medium text-gray-900 text-xs">{table.name}</p>,
    },
    {
      column: <p className="font-medium text-gray-900 text-xs">{table.product}</p>,
    },
    {
      column: <p className="min-w-[150px] font-medium text-gray-900 text-xs">{table.percentage}</p>,
    },
    {
      column: <p className="font-medium text-gray-900 text-xs">{table.requestDate}</p>,
    },
    {
      column: (
        <p className="min-w-[350px] text-center font-medium text-gray-900 text-xs">
          {table.actions}
        </p>
      ),
    },
  ]

  return (
    <div className="flex w-full flex-col">
      <p className="p-6 font-semibold text-3xl text-black-base">{`${t.youGot} ${
        rows?.length || 0
      } ${t.newAffiliatesRequest}`}</p>
      <div className="cm-box h-auto">
        <div className="border-b px-5 pb-5">
          <p className="font-semibold text-black-base text-lg">{t.affiliatesRequest}</p>
        </div>
        {isPending ? (
          <Skeleton className="mt-8 h-[600px] w-full max-w-[1436px] rounded-[4px]" />
        ) : listAllRequests?.data && listAllRequests?.data.length > 0 ? (
          <>
            <Table rows={rows || []} columns={columns} />
            <PaginationStates
              page={page}
              perPage={perPage}
              onChangePage={setPage}
              onChangePerPage={setPerPage}
              limitPages={listAllRequests.meta?.countPages || 0}
            />
          </>
        ) : (
          <EmptyBox.Box title={t.empty} subtitle button />
        )}
      </div>
    </div>
  )
}
