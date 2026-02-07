<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import StoreComponent from '@/core/components/table-component/components/store-component.vue'
import TableComponent from '@/core/components/table-component/table-component.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import TableButtonComponent from '../../../../../../core/components/table-component/components/table-button-component.vue'
import { ValidatePlanogramHooksFactory } from '../logic/validate-planogram-hooks'
import type { ValidatePlanogram, ValidatePlanogramFilter } from '../logic/validate-planogram-models'
import { useValidatePlanogramStore } from '../logic/validate-planogram-store'
import ValidatePlanogramDialog from './validate-planogram-dialog.vue'
import RequestReviewDialog from './validate-planogram-request-review-dialog.vue'

const route = useRoute()

const { planogramId, storeId, validatePlanogramDialog } = storeToRefs(useValidatePlanogramStore())

const { useGetAllValidatePlanogram } = ValidatePlanogramHooksFactory()

const { pagination, search, sort, debouncedSearch, rowIndex } = useTableSettings()

const params = computed(() => {
  const queries = route.query
  const {
    storeIds,
    planogramIds,
    companyId: companyIdWebjasper
  } = useFormatQueries(queries) as ValidatePlanogramFilter

  return {
    ...pagination,
    search: debouncedSearch.value,
    ...sort,
    status: ['in_validation'],
    planogramIds,
    storeIds,
    companyIdWebjasper
  }
})

const { data: validatePlanograms, isLoading } = useGetAllValidatePlanogram(params)

const exportParams = computed(() => {
  const queries = route.query
  const { storeIds, companyId } = useFormatQueries(queries) as ValidatePlanogramFilter

  return {
    store_ids: storeIds,
    company_id: companyId
  }
})

const { handleExport: exportCSV } = useExportTableData(
  'csv',
  'planograms_validation_table',
  exportParams
)
const { handleExport: exportXLSX } = useExportTableData(
  'xlsx',
  'planograms_validation_table',
  exportParams
)

const tableStructure: TableStructure = [
  { header: 'Loja', field: 'storeName', component: StoreComponent, componentAction: () => {} },
  { header: 'Planograma', field: 'name' },
  {
    header: 'Validar',
    field: '',
    component: TableButtonComponent,
    componentAction: (data: ValidatePlanogram) => {
      validatePlanogramDialog.value = true
      planogramId.value = data.id
      storeId.value = data.store
    },
    buttonLabel: 'Validar'
  },
  { header: 'Comentário', field: 'observation' },
  { header: 'Data', field: 'sendAt' }
]
</script>

<template>
  <ValidatePlanogramDialog v-if="storeId" />

  <RequestReviewDialog />

  <TableComponent
    v-model:tableStructure="tableStructure"
    :dataTable="validatePlanograms?.data"
    v-model:pagination="pagination"
    v-model:rowIndex="rowIndex"
    v-model:search="search"
    :sort="sort"
    :isLoading="isLoading"
    :total="validatePlanograms?.meta.total || 0"
    :csv="exportCSV"
    :xlsx="exportXLSX"
  />
</template>
<style lang="css">
.p-select {
  border-radius: 8px !important;
}
</style>
