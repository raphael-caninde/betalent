<script setup lang="tsx">
import { computed } from 'vue'

import ImageComponent from '@/core/components/table-component/components/image-component.vue'
import StoreComponent from '@/core/components/table-component/components/store-component.vue'
import TableComponent from '@/core/components/table-component/table-component.vue'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import { ExecutedVisitsHooksFactory } from '../../../../../../infra/hooks/HTTP/planograms/scheduled-visits/executed-visits-hooks'

const { pagination, sort, debouncedSearch, rowIndex } = useTableSettings()

const params = computed(() => {
  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value
  }
})

const { useGetAllGroupPermissions } = ExecutedVisitsHooksFactory()

const { data: executedVisits } = useGetAllGroupPermissions(params)

const tableStructure: TableStructure = [
  { header: 'Empresa', field: 'tenantName', component: null },
  { header: 'Loja', field: 'store', component: StoreComponent },
  { header: 'Planograma', field: 'planogramName', component: null },
  { header: 'Agendamento', field: 'scheduledDatetime', component: null },
  { header: 'Tempo Previsto', field: 'estimatedExecutionTime', component: null },
  { header: 'Check In', field: 'checkIn', component: null },
  { header: '', field: 'checkInImage', component: ImageComponent, specificField: 'checkInImage' },
  { header: 'Check Out', field: 'checkOut', component: null },
  { header: '', field: 'checkOutImage', component: ImageComponent, specificField: 'checkOutImage' }
]
</script>

<template>
  <TableComponent
    :data-table="executedVisits?.data"
    :table-structure="tableStructure"
    v-model:pagination="pagination"
    v-model:row-index="rowIndex"
    v-model:search="debouncedSearch"
    :total="executedVisits?.meta.total"
  />
</template>
