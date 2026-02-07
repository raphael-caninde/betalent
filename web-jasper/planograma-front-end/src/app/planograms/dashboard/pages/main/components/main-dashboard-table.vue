<script setup lang="tsx">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import type { DashboardFilters } from '@/app/planograms/dashboard/model/models/main-dashboard'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import DateFormattedComponent from '@/core/components/table-component/components/date-formatted-component.vue'
import HeaderExport from '@/core/components/table-component/components/header-export.vue'
import StatusComponent from '@/core/components/table-component/components/status-component.vue'
import StoreComponent from '@/core/components/table-component/components/store-component.vue'
import TableComponent from '@/core/components/table-component/table-component.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import { MainDashboardHooksFactory } from '../../../infra/main-dashboard-hooks'
import { mainDashboardExports } from './main-dashboard-params'

const { pagination, sort, debouncedSearch, rowIndex } = useTableSettings()

const selectedDate = ref()

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as DashboardFilters
  const initialDate = selectedDate.value?.[0]
  const finalDate = selectedDate.value?.[1]

  const statusFormatted = queriesFormatted?.status
    ? queriesFormatted.status
    : ['in_validation', 'in_approval', 'rejected', 'updated', 'approved', 'pending']

  return {
    initialDate,
    finalDate,
    ...queriesFormatted,
    status: statusFormatted,
    ...pagination,
    ...sort,
    search: debouncedSearch.value
  }
})

const { useGetPlanogram } = MainDashboardHooksFactory()

const { data: planograms, isFetching } = useGetPlanogram(params)

const tableStructure: TableStructure = [
  { header: 'Loja', field: 'storeName', component: StoreComponent, sort: 'store_name' },
  { header: 'Planograma', field: 'name', component: null, sort: 'name' },
  { header: 'Status', field: 'status', component: StatusComponent, sort: 'status' },
  { header: 'Bandeira', field: 'flags', component: null, sort: 'flag' },
  { header: 'Data', field: 'sendAt', component: DateFormattedComponent, sort: 'sent_at' }
]

const { componentRef, exportCSV, exportPDF, exportXLSX, planogramsExport } = mainDashboardExports({
  debouncedSearch,
  sort
})
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl">
    <TableComponent
      v-model:tableStructure="tableStructure"
      :dataTable="planograms?.data"
      v-model:pagination="pagination"
      v-model:rowIndex="rowIndex"
      v-model:search="debouncedSearch"
      v-model:selected-date="selectedDate"
      :sort="sort"
      :isLoading="isFetching"
      :total="planograms?.meta.total || 0"
      has-date
    >
      <template v-slot:header>
        <HeaderExport :csv="exportCSV" :xlsx="exportXLSX" :pdf="exportPDF" />
      </template>
    </TableComponent>
  </div>
  <div class="hidden">
    <ExportTablePdf
      ref="componentRef"
      :structure="tableStructure"
      :data-table="planogramsExport?.data"
    />
  </div>
</template>

<style lang="css">
.p-select {
  border-radius: 8px !important;
}
.p-paginator {
  background-color: var(--p-paginator-background-custom) !important;
}

.p-paginator-page.p-paginator-page-selected {
  background-color: theme('colors.orange.500') !important;
  color: #ffffff !important;
}
</style>
