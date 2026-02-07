import { useTranslation } from 'react-i18next'
import type { RowItem } from '@/components/molecules/table'
import TablePrimitive from '@/components/molecules/table'
import { TableBoxShadow } from '@/components/molecules/table/box-shadow'
import { HeaderCellOrderBy } from '@/components/molecules/table/header-cell-orderby'

type TableProps = {
  rows?: { item: JSX.Element }[][]
  rowLinks?: string[]
}

export default function Table({ rows }: TableProps) {
  const { t: translations } = useTranslation()
  const t = translations('Project', { returnObjects: true })

  const columns = [
    {
      column: (
        <HeaderCellOrderBy
          name="name"
          label={t.Table.project}
          orderBy={'createdAt'}
          orderByMode={'desc'}
          onClick={() => {
            // void automationFiltersActions.setOrderBy('name')
          }}
        />
      ),
      className:
        'flex w-full min-w-[580px] border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      column: (
        <HeaderCellOrderBy
          name="createdAt"
          label={t.Table.lastUpdate}
          orderBy={'createdAt'}
          orderByMode={'desc'}
          onClick={() => {
            // void automationFiltersActions.setOrderBy('createdAt')
          }}
        />
      ),
      className: 'w-[180px] min-w-[180px]',
    },
    {
      column: (
        <HeaderCellOrderBy
          name="createdAt"
          label={t.Table.totalImports}
          orderBy={'createdAt'}
          orderByMode={'desc'}
          onClick={() => {
            // void automationFiltersActions.setOrderBy('createdAt')
          }}
        />
      ),
      className: 'w-[180px] min-w-[180px]',
    },
    {
      column: <p className="text-center">{t.Table.share}</p>,
      className: 'w-[180px] min-w-[180px]',
    },
  ]

  return (
    <TableBoxShadow className="rounded-[16px]">
      <TablePrimitive columns={columns} rows={rows as RowItem[][]} />
    </TableBoxShadow>
  )
}
