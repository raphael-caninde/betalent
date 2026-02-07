import { ref, computed } from 'vue'
import type { Table, SortingState, ColumnFiltersState, VisibilityState, ColumnDef } from '@tanstack/vue-table'
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useVueTable,
} from '@tanstack/vue-table'

/**
 * Composable para inicializar uma instância de @tanstack/vue-table com estados reativos
 * @param options - configuração da tabela
 */
export function useTable<TData>(options: {
  data: TData[] | Ref<TData[]>
  columns: ColumnDef<TData, any>[]
  initialPageSize?: number
}) {
  const sorting = ref<SortingState>([])
  const columnFilters = ref<ColumnFiltersState>([])
  const columnVisibility = ref<VisibilityState>({})
  const rowSelection = ref({})

  const table = useVueTable<TData>({
    data: options.data,
    columns: options.columns,
    state: {
      get sorting() {
        return sorting.value
      },
      get columnFilters() {
        return columnFilters.value
      },
      get columnVisibility() {
        return columnVisibility.value
      },
      get rowSelection() {
        return rowSelection.value
      },
    },
    onSortingChange: (updaterOrValue) => {
      sorting.value = typeof updaterOrValue === 'function' ? updaterOrValue(sorting.value) : updaterOrValue
    },
    onColumnFiltersChange: (updaterOrValue) => {
      columnFilters.value = typeof updaterOrValue === 'function' ? updaterOrValue(columnFilters.value) : updaterOrValue
    },
    onColumnVisibilityChange: (updaterOrValue) => {
      columnVisibility.value =
        typeof updaterOrValue === 'function' ? updaterOrValue(columnVisibility.value) : updaterOrValue
    },
    onRowSelectionChange: (updaterOrValue) => {
      rowSelection.value = typeof updaterOrValue === 'function' ? updaterOrValue(rowSelection.value) : updaterOrValue
    },
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    initialState: {
      pagination: {
        pageSize: options.initialPageSize ?? 10,
      },
    },
  })

  if (isRef(options.data)) {
    watch(options.data, (newData) => {
      table.setOptions((prev) => ({ ...prev, data: newData }))
    })
  }

  return {
    table,
    sorting,
    columnFilters,
    columnVisibility,
    rowSelection,
  }
}

/**
 * Composable para encapsular a lógica de paginação de uma instância de @tanstack/vue-table
 * @param table - instância da tabela retornada por useTable
 */
export function useTablePagination<TData>(table: Table<TData>) {
  const pageIndex = computed(() => table.getState().pagination.pageIndex)
  const pageSize = computed(() => table.getState().pagination.pageSize)
  const pageCount = computed(() => table.getPageCount())
  const canPreviousPage = computed(() => table.getCanPreviousPage())
  const canNextPage = computed(() => table.getCanNextPage())
  const filteredSelectedRows = computed(() => table.getFilteredSelectedRowModel().rows.length)
  const filteredRows = computed(() => table.getFilteredRowModel().rows.length)

  function setPageSize(value: string) {
    table.setPageSize(Number(value))
  }

  function goToFirstPage() {
    table.setPageIndex(0)
  }

  function goToPreviousPage() {
    table.previousPage()
  }

  function goToNextPage() {
    table.nextPage()
  }

  function goToLastPage() {
    table.setPageIndex(table.getPageCount() - 1)
  }

  return {
    pageIndex,
    pageSize,
    pageCount,
    canPreviousPage,
    canNextPage,
    filteredSelectedRows,
    filteredRows,
    setPageSize,
    goToFirstPage,
    goToPreviousPage,
    goToNextPage,
    goToLastPage,
  }
}
