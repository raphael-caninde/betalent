import { computed, type Ref, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import { numberToArray } from '@/core/components/news/selects/components/string-to-array'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import { MainDashboardHooksFactory } from '../../../infra/main-dashboard-hooks'
import type { DashboardFilters } from '../../../model/models/main-dashboard'
import { useExportTableData } from './use-export-table-data'

interface MainDashboardExports {
  debouncedSearch: Ref<string>
  sort: {
    orderBy: string
    orderDirection: '' | 'asc' | 'desc'
  }
}

export function mainDashboardExports({ debouncedSearch, sort }: MainDashboardExports) {
  const route = useRoute()

  const exportParams = computed(() => {
    const queries = route.query
    const { companyId, planogramIds, storeIds, status } = useFormatQueries(
      queries
    ) as DashboardFilters

    const statusFormatted = status || [
      'in_validation',
      'in_approval',
      'rejected',
      'updated',
      'approved',
      'pending'
    ]

    return {
      company_ids: numberToArray(companyId),
      planogram_ids: numberToArray(planogramIds),
      store_ids: numberToArray(storeIds),
      status: statusFormatted,
      search: debouncedSearch.value
    }
  })

  const { handleExport: exportCSV } = useExportTableData('csv', 'planograms', exportParams)

  const { handleExport: exportXLSX } = useExportTableData('xlsx', 'planograms', exportParams)

  const exportPDFParams = computed(() => {
    const queries = route.query
    const queriesFormatted = useFormatQueries(queries) as DashboardFilters

    const statusFormatted = queriesFormatted?.status || [
      'in_validation',
      'in_approval',
      'rejected',
      'updated',
      'approved',
      'pending'
    ]

    return {
      paginate: false,
      ...queriesFormatted,
      status: statusFormatted,
      ...sort,
      search: debouncedSearch.value
    }
  })

  const enableFetchData = ref(false)
  const { useGetPlanogram } = MainDashboardHooksFactory()
  const { data: planogramsExport, isFetched } = useGetPlanogram(exportPDFParams, enableFetchData)

  const { handlePrint: exportPDF, componentRef } = useExportTablePDF(
    'Tabela de Planogramas',
    enableFetchData,
    isFetched
  )

  return { exportCSV, exportXLSX, componentRef, exportPDF, planogramsExport }
}
