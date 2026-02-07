<script setup lang="tsx">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import type { QrCodeSelectedOptions } from '@/app/planograms/planogram-management/model/models/qr-code'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import HeaderExport from '@/core/components/table-component/components/header-export.vue'
import TableComponent from '@/core/components/table-component/table-component.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { TableExport } from '@/infra/table-exports'

import { useGetQrCode } from '../../../model/hooks/use-get-qr-code'

const route = useRoute()

const { pagination, sort, debouncedSearch, rowIndex } = useTableSettings()

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as QrCodeSelectedOptions

  return { ...pagination, ...sort, search: debouncedSearch.value, ...queriesFormatted }
})

const { data: QrCode, isLoading } = useGetQrCode(params)

const { tableStructure, QrCodeExport, componentRef, exportPDF } = TableExport.QRCode()
</script>

<template>
  <TableComponent
    v-model:tableStructure="tableStructure"
    :dataTable="QrCode?.data"
    v-model:pagination="pagination"
    v-model:rowIndex="rowIndex"
    v-model:search="debouncedSearch"
    :sort="sort"
    :is-loading="isLoading"
    :total="QrCode?.meta.total || 0"
  >
    <template v-slot:header>
      <HeaderExport :pdf="exportPDF" />
    </template>
  </TableComponent>

  <div class="hidden">
    <ExportTablePdf
      ref="componentRef"
      :structure="tableStructure"
      :data-table="QrCodeExport?.data"
    />
  </div>
</template>
<style lang="css" scoped>
.p-select {
  border-radius: 8px !important;
}
</style>
