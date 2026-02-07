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
  const t = translations('Automations.Table', { returnObjects: true })
  const { filters: automationFilters } = useSnapshot(automationFiltersStore)

  const columns = [
    {
      column: (
        <HeaderCellOrderBy
          name="name"
          label={t.automation}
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
      column: <p className="text-left">{t.executions}</p>,
      className: 'w-[140px] min-w-[140px] pl-8 sm:rounded-l-[4px]',
    },
    {
      column: (
        <HeaderCellOrderBy
          name="createdAt"
          label={t.createdAt}
          orderBy={automationFilters.orderBy || 'createdAt'}
          orderByMode={automationFilters.orderByMode || 'desc'}
          onClick={() => {
            void automationFiltersActions.setOrderBy('createdAt')
          }}
        />
      ),
      className: 'w-[180px] min-w-[180px]',
    },
    {
      column: (
        <HeaderCellOrderBy
          name="updatedAt"
          label={t.lastEdition}
          orderBy={automationFilters.orderBy || 'createdAt'}
          orderByMode={automationFilters.orderByMode || 'desc'}
          onClick={() => {
            void automationFiltersActions.setOrderBy('updatedAt')
          }}
        />
      ),
      className: 'w-[180px] min-w-[180px]',
    },
    {
      column: (
        <HeaderCellOrderBy
          name="mode"
          label={t.status}
          orderBy={automationFilters.orderBy || 'createdAt'}
          orderByMode={automationFilters.orderByMode || 'desc'}
          onClick={() => {
            void automationFiltersActions.setOrderBy('mode')
          }}
        />
      ),
      className: 'w-[140px] min-w-[140px]',
    },
  ]

  return <TablePrimitive columns={columns} rows={rows || []} rowLinks={rowLinks} />
}
