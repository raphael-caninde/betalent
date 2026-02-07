<script setup lang="tsx">
import { computed, ref } from 'vue'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import { FloorPlanHooks } from '@/app/trade-marketing/pages/dashboard/components/functions/trade-service'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import HeaderExport from '@/core/components/table-component/components/header-export.vue'
import PushToComponent from '@/core/components/table-component/components/push-to-plan.vue'
import TableComponent from '@/core/components/table-component/table-component.vue'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import { NegotiationPhysicalSpacesActions } from './negotiation-physical-spaces.actions'

const { pagination, sort, debouncedSearch, rowIndex } = useTableSettings()

const params = computed(() => {
  return {
    ...pagination,
    sort,
    search: debouncedSearch.value
  }
})

const { data: floorPlans } = FloorPlanHooks.useGetFloorPlansByStore(params)

const { data: me } = useGetMe()

const { openPlan } = NegotiationPhysicalSpacesActions(me.value?.id)

const { handleExport: exportCSV } = useExportTableData('csv', 'negotiation_trade')
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'negotiation_trade')

const exportPDFParams = computed(() => {
  return { paginate: false }
})

const enableFetchData = ref(false)

const { data: physicalSpacesExport, isFetched } = FloorPlanHooks.useGetFloorPlansByStore(
  exportPDFParams,
  enableFetchData
)

const { handlePrint: exportPDF, componentRef } = useExportTablePDF(
  'Tabela de Espaços Fisicos',
  enableFetchData,
  isFetched
)

const tableStructure: TableStructure = [
  { header: 'Loja', field: 'store', component: null, sort: 'store' },
  {
    header: 'Pontos a Negociar',
    field: 'trade.totalNegotiable',
    component: null,
    sort: 'trade.totalNegotiable'
  },
  {
    header: 'Pontos em Negociação',
    field: 'trade.totalNegotiations',
    component: null,
    sort: 'trade.totalNegotiations'
  },
  {
    header: 'Pontos Executados',
    field: 'trade.totalNegotiationsExecuted',
    component: null,
    sort: 'trade'
  },
  {
    header: '',
    field: '',
    component: PushToComponent,
    componentAction: openPlan,
    sort: ''
  }
]
</script>

<template>
  <TableComponent
    v-model:table-structure="tableStructure"
    :data-table="floorPlans?.data"
    v-model:pagination="pagination"
    v-model:rowIndex="rowIndex"
    v-model:search="debouncedSearch"
    :is-loading="false"
    :sort="sort"
    :total="floorPlans?.meta.total"
  >
    <template v-slot:header>
      <HeaderExport :csv="exportCSV" :xlsx="exportXLSX" :pdf="exportPDF" />
    </template>
  </TableComponent>

  <div class="hidden">
    <ExportTablePdf
      ref="componentRef"
      :structure="tableStructure"
      :data-table="physicalSpacesExport?.data"
    />
  </div>
</template>
