import { useTranslation } from 'react-i18next'
import { useProjectImportedRows } from '@/components/molecules/project-imported-rows'
import type { RowItem } from '@/components/molecules/table'
import TablePrimitive from '@/components/molecules/table'
import { TableBoxShadow } from '@/components/molecules/table/box-shadow'
import { HeaderCellOrderBy } from '@/components/molecules/table/header-cell-orderby'
import { useProjectsQuery } from '@/services/projects/use-projects-query'
import { Loading } from './loading'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('Project.Imported.Table.Column', { returnObjects: true })

  const { data: projects, isPending } = useProjectsQuery()
  const { rows, subRows } = useProjectImportedRows(projects)

  const columns = [
    {
      column: (
        <HeaderCellOrderBy
          name="name"
          label={t.name}
          orderBy={'createdAt'}
          orderByMode={'desc'}
          onClick={() => {
            // void automationFiltersActions.setOrderBy('name')
          }}
        />
      ),
      className: 'w-full min-w-[380px] max-w-[660px]',
    },
    {
      column: (
        <HeaderCellOrderBy
          name="createdAt"
          label={t.category}
          orderBy={'createdAt'}
          orderByMode={'desc'}
          onClick={() => {
            // void automationFiltersActions.setOrderBy('createdAt')
          }}
        />
      ),
      className: 'flex min-w-[220px] max-w-[240px]',
    },
    {
      column: (
        <HeaderCellOrderBy
          name="createdAt"
          label={t.status}
          orderBy={'createdAt'}
          orderByMode={'desc'}
          onClick={() => {
            // void automationFiltersActions.setOrderBy('createdAt')
          }}
        />
      ),
      className: 'flex w-full min-w-[220px] max-w-[280px]',
    },
    {
      column: (
        <HeaderCellOrderBy
          name="createdAt"
          label={t.importBy}
          orderBy={'createdAt'}
          orderByMode={'desc'}
          onClick={() => {
            // void automationFiltersActions.setOrderBy('createdAt')
          }}
        />
      ),
      className: 'flex min-w-[220px] max-w-[280px]',
    },
    {
      column: (
        <HeaderCellOrderBy
          name="createdAt"
          label={t.dateImport}
          orderBy={'createdAt'}
          orderByMode={'desc'}
          onClick={() => {
            // void automationFiltersActions.setOrderBy('createdAt')
          }}
        />
      ),
      className: 'flex min-w-[220px] max-w-[220px]',
    },
  ]

  if (isPending) {
    return <Loading />
  }

  return (
    <TableBoxShadow className="rounded-[16px]">
      <TablePrimitive columns={columns} rows={rows as RowItem[][]} subItem={subRows} />
    </TableBoxShadow>
  )
}
