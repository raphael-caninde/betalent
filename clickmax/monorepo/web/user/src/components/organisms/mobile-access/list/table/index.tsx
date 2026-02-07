import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import TablePrimitive from '@/components/molecules/table'
import { HeaderCellOrderBy } from '@/components/molecules/table/header-cell-orderby'
import { automationFiltersActions, automationFiltersStore } from '@/store/ducks/automation-filters'

type TableProps = {
  rows?: { item: JSX.Element }[][]
  rowLinks?: string[]
}

export default function Table({ rows, rowLinks }: TableProps) {
  const { t: translations } = useTranslation()
  const t = translations('ConnectApp.Table', { returnObjects: true })
  const { filters: automationFilters } = useSnapshot(automationFiltersStore)

  const columns = [
    {
      column: (
        <HeaderCellOrderBy
          name="name"
          label={t.header.name}
          orderBy={automationFilters.orderBy || 'createdAt'}
          orderByMode={automationFilters.orderByMode || 'desc'}
          onClick={() => {
            void automationFiltersActions.setOrderBy('name')
          }}
        />
      ),
      className:
        'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      column: <p className="text-left">{''}</p>,
      className: 'w-[140px] min-w-[140px] pl-8 sm:rounded-l-[4px]',
    },
    {
      column: (
        <HeaderCellOrderBy
          name="device"
          label={t.header.device}
          orderBy={automationFilters.orderBy || 'createdAt'}
          orderByMode={automationFilters.orderByMode || 'desc'}
          onClick={() => {
            void automationFiltersActions.setOrderBy('createdAt')
          }}
        />
      ),
      className: 'w-[180px] min-w-[180px]',
    },
  ]

  return <TablePrimitive columns={columns} rows={rows || []} rowLinks={rowLinks} />
}
