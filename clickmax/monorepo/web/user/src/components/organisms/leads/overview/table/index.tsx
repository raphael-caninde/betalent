import type { ListLeads2xx } from '@clickmax/crm-sdk'
import { Button, Icons as IconsDS } from '@clickmax/ui'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Checkbox from '@/components/atoms/checkbox'
import { EmptyState } from '@/components/molecules/empty-state'
import TablePrimitive from '@/components/molecules/table'
import { HeaderCellOrderBy } from '@/components/molecules/table/header-cell-orderby'
import { useListLeadsQuery } from '@/services/crm/use-crm-query'
import { Warning } from '@/shared/ui/icons'
import { openLeadsFiltersDrawer } from '@/store/drawers/open-drawers'
import { leadsControllersActions, leadsControllersStore } from '@/store/ducks/leads-controllers'
import { leadsFiltersActions, leadsFiltersStore } from '@/store/ducks/leads-filters'
import { leadsFiltersV2Actions } from '@/store/ducks/leads-filters-v2'
import { openAddToListModal } from '@/store/modals/open-modals'

interface TableProps {
  rows: {
    id: number
    item: JSX.Element
  }[][]
  rowLinks?: string[]
  leads?: ListLeads2xx
}

export default function Table({ rows, rowLinks, leads }: TableProps) {
  const { t: translations } = useTranslation()
  const t = translations('Leads.Body', { returnObjects: true })

  const [masterCheckbox, setMasterCheckbox] = useState<boolean | 'indeterminate'>(false)

  const { filters } = useSnapshot(leadsFiltersStore)

  const { selectedLeadsId, selectController, allowBatchSelectAllLeads } =
    useSnapshot(leadsControllersStore)

  const { data: leadsList } = useListLeadsQuery({
    page: 1,
    perPage: 10,
    emptyEmail: true,
    emptyTelephone: true,
  })

  const activeFilters = leadsFiltersV2Actions.getActiveFilters()

  useEffect(() => {
    leadsFiltersActions.set('refetch', false)
  }, [filters.refetch])

  useEffect(() => {
    setMasterCheckbox(selectController)
  }, [selectController])

  useEffect(() => {
    if (selectedLeadsId.length === 0) {
      leadsControllersActions.replace('selectController', false)
    }
  }, [selectedLeadsId])

  const columns = [
    {
      label: t.Table.subscriber,
      column: (
        <div className="flex items-center gap-4">
          <Checkbox
            containerClass="gap-0"
            checked={masterCheckbox}
            onCheckedChange={() => {
              if (masterCheckbox && selectedLeadsId.length > 0) {
                leadsControllersActions.reset()
                return
              }
              if (!masterCheckbox) {
                leadsControllersActions.setAll('selectedLeadsId', leads?.data)
              }
            }}
          />

          <HeaderCellOrderBy
            name="name"
            label={t.Table.subscriber}
            orderBy={Object.keys(filters.selectedOrder)[0] || ''}
            orderByMode={Object.values(filters.selectedOrder)[0] || ''}
            onClick={() => {
              leadsFiltersActions.setOrder(
                'name',
                filters.selectedOrder.name === 'asc' ? 'desc' : 'asc',
              )
            }}
          />
        </div>
      ),
      visible: true,
      ignore: true,
      className:
        'w-full min-w-[316px] border-[#EFF1F2] border-r-2 sm:sticky sm:left-0 sm:mr-[2px] sm:rounded-r-[4px]',
    },
    {
      label: t.Table.date,
      column: (
        <HeaderCellOrderBy
          label={t.Table.date}
          name="createdAt"
          orderBy="createdAt"
          orderByMode={filters.selectedOrder.createdAt || 'none'}
          onClick={() => {
            const currentOrder = filters.selectedOrder.createdAt
            const newOrder = currentOrder === 'desc' ? 'asc' : 'desc'
            leadsFiltersActions.setOrder('createdAt', newOrder)
            leadsFiltersActions.setSelected('selectedFilters', 'createdAt')
          }}
        />
      ),
      visible: true,
      className: 'max-w-[184px] min-w-[184px] sm:rounded-l-[4px] pl-8',
    },
    {
      label: t.Table.products,
      column: t.Table.products,
      visible: true,
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      label: t.Table.purchases,
      column: t.Table.purchases,
      visible: true,
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      label: t.Table.ltv,
      column: t.Table.ltv,
      visible: true,
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      label: t.Table.averageTicket,
      column: t.Table.averageTicket,
      visible: true,
      className: 'max-w-[162px] min-w-[162px]',
    },
    {
      label: t.Table.lastPurchaseDate,
      column: t.Table.lastPurchaseDate,
      visible: true,
      className: 'max-w-[220px] min-w-[220px]',
    },
    {
      label: t.Table.lastPurchaseValue,
      column: t.Table.lastPurchaseValue,
      visible: true,
      className: 'max-w-[220px] min-w-[220px]',
    },
  ]

  useEffect(() => {
    leadsFiltersActions.setColumns(
      columns.map((column, index) => ({
        id: index + 1,
        label: column.label,
        visible: column.visible,
        ignore: column.ignore,
      })),
    )
  }, [])

  const visibleColumns = useMemo(() => {
    const filteredColumns = filters.columns
      .filter((columnTable) => columnTable.visible)
      .map((columnTable) => {
        const columnInfo = columns.find((_column, index) => index + 1 === columnTable.id)
        return {
          id: columnTable.id,
          ...columnInfo,
          column: columnInfo?.column ?? '',
        }
      })

    return filteredColumns.length > 1 ? filteredColumns : []
  }, [filters.columns, columns])

  const visibleRows = useMemo(() => {
    const filteredRows = rows?.map((row) =>
      visibleColumns
        .map((visibleColumn) => row.find((rowItem) => rowItem.id === visibleColumn.id))
        .filter((item) => item !== undefined),
    )

    return visibleColumns.length !== 1 ? filteredRows : []
  }, [rows, visibleColumns])

  return (
    <>
      {allowBatchSelectAllLeads && (
        <button
          className="mb-4 flex w-full items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-blue-500 text-sm"
          type="button"
          onClick={() => {
            leadsControllersActions.replace('selectedBatchAllLeads', true)
            void openAddToListModal({ leadIds: [] })
          }}
        >
          <Warning className="h-4 w-4 fill-blue-500" />
          <div className="cursor-pointer underline-offset-2 hover:underline hover:decoration-solid">
            {t.batchLeadsToLists.start}{' '}
            <b>
              {leadsList?.meta?.countItens} {t.contacts}
            </b>{' '}
            {t.batchLeadsToLists.end}
          </div>
        </button>
      )}
      <TablePrimitive columns={visibleColumns} rows={visibleRows} rowLinks={rowLinks} isCheckbox />

      {rows && rows.length < 1 && activeFilters.length > 0 && (
        <EmptyState title={t.emptySearch}>
          <Button
            size="small"
            className="mt-4 flex items-center gap-3 text-nowrap"
            onClick={() => {
              void openLeadsFiltersDrawer()
            }}
          >
            {t.changeFilters}
            <div className="rounded-full bg-slate-12 p-[6px]">
              <IconsDS.NeutralArrow width={16} height={16} className="rotate-0 fill-[#D4FF00]" />
            </div>
          </Button>
        </EmptyState>
      )}
    </>
  )
}
