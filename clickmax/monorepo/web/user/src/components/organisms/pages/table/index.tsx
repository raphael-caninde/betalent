import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import TablePrimitive from '@/components/molecules/table'
import { HeaderCellOrderBy } from '@/components/molecules/table/header-cell-orderby'
import { pageFiltersActions, pageFiltersStore } from '@/store/ducks/page-filters'

type TableProps = {
  rows?: { item: JSX.Element }[][]
  rowLinks?: string[]
}

export default function Table({ rows, rowLinks }: TableProps) {
  const { t: translations } = useTranslation()
  const t = translations('Pages', { returnObjects: true })
  const { filters: pageFilters } = useSnapshot(pageFiltersStore)

  useEffect(() => {
    pageFiltersActions.reset()
    pageFiltersActions.setPagination(1)
  }, [])

  const columns = [
    {
      column: (
        <HeaderCellOrderBy
          name="name"
          label={t.Table.page}
          orderBy={pageFilters.column[0] || ''}
          orderByMode={pageFilters.order[0]?.toLowerCase() || ''}
          onClick={() => {
            void pageFiltersActions.newSetOrder('name')
          }}
        />
      ),
      className:
        'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      column: <p className="text-left">{t.Table.views}</p>,
      className: 'w-[180px] min-w-[180px] pl-8 sm:rounded-l-[4px]',
    },
    {
      column: <p className="text-left">{t.Table.uniqueViews}</p>,
      className: 'w-[180px] min-w-[180px]',
    },
    {
      column: <p className="text-left">{t.Table.link}</p>,
      className: 'w-[580px] min-w-[580px]',
    },
  ]

  return <TablePrimitive columns={columns} rows={rows || []} rowLinks={rowLinks} />
}
