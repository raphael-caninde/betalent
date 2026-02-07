import { Button, EmptyBox, Icons, Skeleton, StatisticsBox } from '@clickmax/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { format } from 'date-fns'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import StatusBadge from '@/components/atoms/status-badge'
import TooltipIcon from '@/components/atoms/tooltip-icon'
import PaginationStates from '@/components/molecules/pagination-states'
import Table from '@/components/molecules/table'
import { useProjectAffiliationsQuery } from '@/services/affiliates/use-affiliates-query'
import { openAffiliatesFiltersDrawer, openInfoCommissionDrawer } from '@/store/drawers/open-drawers'
import { myAffiliateFiltersStore } from '@/store/ducks/my-affiliate-filters'
import { calculateBadgeType } from '@/utils/calculate-badge-type'
import { formatCurrency } from '@/utils/format-currency'
import { removeNullValuesInObjects } from '@/utils/remove-null-values-in-objects'

export const Route = createFileRoute('/_auth/$org/products/_affiliates-layout/my-affiliates/')({
  component: MyAffiliates,
})

function MyAffiliates() {
  const { t: translations } = useTranslation()
  const t = translations('MyAffiliates.Body', { returnObjects: true })
  const tEmpty = translations('MyAffiliates.Empty', { returnObjects: true })
  const tColumn = translations('MyAffiliates.Table', { returnObjects: true })

  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const { filters } = useSnapshot(myAffiliateFiltersStore)

  const { data, isPending } = useProjectAffiliationsQuery(
    removeNullValuesInObjects({
      ...filters.selectedFilters,
      page,
      perPage,
    }),
  )

  const rows = data?.projectAffiliations?.data.map((affiliate) => [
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
      item: (
        <StatusBadge status={affiliate.status ? 'active' : 'inactive'}>
          {affiliate?.status ? t.active : t.inactive}
        </StatusBadge>
      ),
    },
    {
      item: (
        <p className="font-medium text-black-base text-sm">
          {format(affiliate.affiliationDate, 'dd/MM/yyyy')}
        </p>
      ),
    },
    {
      item: (
        <p className="font-medium text-black-base text-sm">
          {formatCurrency(affiliate?.salesAmount / 100 || 0)}
        </p>
      ),
    },
  ])

  const columns = [
    {
      column: <p className="font-medium text-gray-900 text-xs">{tColumn.name}</p>,
    },
    {
      column: <p className="font-medium text-gray-900 text-xs">{tColumn.project}</p>,
    },
    {
      column: <p className="font-medium text-gray-900 text-xs">{tColumn.status}</p>,
    },
    {
      column: <p className="font-medium text-gray-900 text-xs">{tColumn.solicitationDate}</p>,
    },
    {
      column: <p className="font-medium text-gray-900 text-xs">{tColumn.total}</p>,
    },
  ]

  const options = data?.projectAffiliations?.data.map((affiliate) => {
    const editOption = {
      icon: (
        <TooltipIcon title="Info">
          <Icons.EyeVisible
            width={20}
            height={20}
            className="pointer-events-none stroke-primary-800"
          />
        </TooltipIcon>
      ),
      name: 'Info',
      onClick: () => void openInfoCommissionDrawer(affiliate),
    }

    return [editOption].filter(Boolean)
  })

  return (
    <>
      {isPending ? (
        <Skeleton className="h-[600px] w-full max-w-[1436px] rounded-[4px]" />
      ) : (
        <div className="flex w-full flex-col gap-4">
          <div className="cards-container-cols-3">
            <StatisticsBox.Assembled
              badgeType={calculateBadgeType(data?.globalAffiliationsInfo?.numberOfAffiliates || 0)}
              title={t.Cards.title1}
              value={(data?.globalAffiliationsInfo?.numberOfAffiliates as unknown as string) || '0'}
              subtitle=""
              rate={0}
            />
            <StatisticsBox.Assembled
              badgeType={calculateBadgeType(data?.globalAffiliationsInfo?.salesAmount || 0)}
              title={t.Cards.title2}
              value={formatCurrency((data?.globalAffiliationsInfo?.salesAmount ?? 0) / 100)}
              subtitle=""
              rate={0}
            />
            <StatisticsBox.Assembled
              badgeType={calculateBadgeType(
                data?.globalAffiliationsInfo?.commissionsPaidValue || 0,
              )}
              title={t.Cards.title3}
              value={formatCurrency(
                (data?.globalAffiliationsInfo?.commissionsPaidValue ?? 0) / 100 || 0,
              )}
              subtitle=""
              rate={0}
            />
          </div>
          <div className="cm-box h-auto px-0">
            <div className="border-b px-5 pb-5">
              <p className="font-semibold text-black-base text-lg">{t.yourAffiliates}</p>
            </div>
            <div className="flex items-center justify-end border-b px-5 py-5">
              <Button
                type="button"
                onClick={() => void openAffiliatesFiltersDrawer()}
                className={
                  'flex h-10 w-auto items-center justify-center gap-2 rounded-[32px] border border-gray-300 bg-white px-[14px] py-[10px] shadow-box-shadow'
                }
              >
                <Icons.Filters width={20} height={20} className="stroke-black-base" />
                <span className="font-semibold text-black-base text-sm leading-[120%]">
                  {t.Filter.placeholder}
                </span>
              </Button>
            </div>

            {data?.projectAffiliations?.data && data?.projectAffiliations?.data.length > 0 ? (
              <div>
                <Table rows={rows || []} columns={columns} options={options} />
                <PaginationStates
                  page={page}
                  perPage={perPage}
                  onChangePage={(pages) => setPage(pages)}
                  onChangePerPage={(perPages) => setPerPage(perPages)}
                  limitPages={data?.projectAffiliations.meta.countPages}
                />
              </div>
            ) : (
              <EmptyBox.Box
                title={tEmpty.title}
                subtitle={<span className="flex max-w-[562px]">{tEmpty.subTitle}</span>}
                button={
                  <Button size="large" className="min-w-[150px]" asChild>
                    <Link to={'/projects'}>{tEmpty.button}</Link>
                  </Button>
                }
              />
            )}
          </div>
        </div>
      )}
    </>
  )
}
