<script setup lang="tsx">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import FullListModal from '@/app/trade/monitoring-and-reporting/pages/trade-control/components/full-list-modal.vue'
import DateFormattedComponent from '@/core/components/table-component/components/date-formatted-component.vue'
import ImageComponent from '@/core/components/table-component/components/image-component.vue'
import StoreComponent from '@/core/components/table-component/components/store-component.vue'
import SupplierComponent from '@/core/components/table-component/components/supplier-component.vue'
import TableComponent from '@/core/components/table-component/table-component.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'
import { PerformanceDashboardFactory } from '@/infra/hooks/HTTP/trade/performance-dashboard-hooks'
import type { PerformanceDashboardFilters } from '@/infra/models/trade/performance-dashboard-models'

const { pagination, sort, debouncedSearch, rowIndex } = useTableSettings()

const route = useRoute()
const params = computed(() => {
  const queries = route.query

  const { storeId, negotiationType, userIdString, supplierId, period, statusControl } =
    useFormatQueries(queries) as PerformanceDashboardFilters
  return {
    ...pagination,
    search: debouncedSearch.value,
    storeId,
    negotiationType: negotiationType,
    userId: userIdString,
    statusControl,
    supplierId: supplierId,
    period: period,
    ...sort
  }
})

const { useGetNegotiations } = PerformanceDashboardFactory()

const { data: dashboardTable, isLoading } = useGetNegotiations(params)

const selectedDate = ref()

const { handleExport: exportCSV } = useExportTableData('csv', 'dashboard')
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'dashboard')

const tableStructure: TableStructure = [
  { header: 'ID/Loja', field: 'store', component: StoreComponent, sort: 'store_name' },
  {
    header: 'Imagem',
    field: 'imageUrl',
    component: ImageComponent,
    sort: '',
    specificField: 'imageUrl'
  },
  { header: 'Classificação', field: 'classification', component: null, sort: 'classification' },
  { header: 'Status', field: 'status', component: null, sort: 'status' },
  { header: 'Categoria', field: 'category', component: null, sort: 'category' },
  { header: 'Fornecedor', field: 'supplier', component: SupplierComponent, sort: 'supplier' },
  {
    header: 'Início da Negociação',
    field: 'startOfNegotiation',
    component: DateFormattedComponent,
    sort: 'start_of_negotiation'
  },
  {
    header: 'Fim da Negociação',
    field: 'endOfNegotiation',
    component: DateFormattedComponent,
    sort: 'end_of_negotiation'
  }
]
</script>
<template>
  <TableComponent
    v-model:tableStructure="tableStructure"
    :dataTable="dashboardTable?.data"
    v-model:pagination="pagination"
    v-model:rowIndex="rowIndex"
    v-model:search="debouncedSearch"
    v-model:selected-date="selectedDate"
    :sort="sort"
    :is-loading="isLoading"
    :total="dashboardTable?.meta.total || 0"
    has-date
  />
  <FullListModal />
</template>
