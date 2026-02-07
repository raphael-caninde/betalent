import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import PaginationStates from '@/components/molecules/pagination-states'
import TablePrimitive from '@/components/molecules/table'
import { useGetListsQuery } from '@/services/crm/use-crm-query'
import { listsActions, listsStore } from '@/store/ducks/lists'

interface TableProps {
  rows?: { item: JSX.Element }[][]
  rowLinks?: string[]
}

export default function Table({ rows, rowLinks }: TableProps) {
  const { t: translations } = useTranslation()
  const t = translations('Lists.Body', {
    returnObjects: true,
  })

  const { filters } = useSnapshot(listsStore)

  const { data: listAll } = useGetListsQuery({
    page: filters.page,
    perPage: filters.perPage,
  })

  const columns = [
    {
      column: t.Table.name,
      className:
        'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
    },
    { column: t.Table.leads, className: 'w-[180px] min-w-[180px] pl-8 sm:rounded-l-[4px]' },
    { column: t.Table.createdAt, className: 'w-[180px] min-w-[180px]' },
    { column: t.Table.engagement, className: 'w-[280px] min-w-[280px]' },
  ]

  return (
    <div className="flex flex-col gap-6 rounded-2xl bg-transparent p-0 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
      <TablePrimitive columns={columns} rows={rows || []} rowLinks={rowLinks} />

      {listAll && listAll.data?.length > 0 && (
        <PaginationStates
          page={filters.page}
          perPage={filters.perPage}
          onChangePage={(page) => listsActions.setPagination('page', page)}
          onChangePerPage={(perPage) => listsActions.setPagination('perPage', perPage)}
          limitPages={listAll.meta.countPages}
        />
      )}
    </div>
  )
}
