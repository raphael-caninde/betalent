import { type ComputedRef, ref } from 'vue'

import {
  type Exportable,
  ExportDataHooksFactory,
  type ExportDataParams,
  type TypeOfExport
} from '@/core/infra/service/export-data-service'

export function useExportTableData(
  type: TypeOfExport,
  exportable: Exportable,
  params?: ComputedRef<ExportDataParams>
) {
  const enabled = ref(false)
  const { useExportData } = ExportDataHooksFactory()

  const { data: exportTable, isFetched } = useExportData(type, exportable, enabled, params)

  function handleExport() {
    enabled.value = true

    const intervalId = setInterval(() => {
      if (isFetched.value && exportTable.value?.download_url) {
        window.location.href = exportTable.value.download_url
        clearInterval(intervalId)
      }
    }, 1000)
  }

  return { handleExport }
}
