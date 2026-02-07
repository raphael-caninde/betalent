import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useGetQrCode } from '@/app/planograms/planogram-management/model/hooks/use-get-qr-code'
import type { QrCodeSelectedOptions } from '@/app/planograms/planogram-management/model/models/qr-code'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import DateFormattedComponent from '@/core/components/table-component/components/date-formatted-component.vue'
import ImageComponent from '@/core/components/table-component/components/image-component.vue'
import StoreComponent from '@/core/components/table-component/components/store-component.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import type { TableStructure } from '@/core/model/models/table-component'

function QRCodeTable() {
  const route = useRoute()
  const enableFetchData = ref(false)

  const params = computed(() => {
    const queries = route.query
    const queriesFormatted = useFormatQueries(queries) as QrCodeSelectedOptions

    return { paginate: false, ...queriesFormatted }
  })

  const { data: QrCodeExport, isFetched } = useGetQrCode(params, enableFetchData)

  const { handlePrint: exportPDF, componentRef } = useExportTablePDF(
    'QR-CODES',
    enableFetchData,
    isFetched
  )

  const tableStructure: TableStructure = [
    { header: 'Loja', field: 'storeName', component: StoreComponent, sort: 'store_name' },
    { header: 'Planograma', field: 'name', component: null, sort: '' },
    { header: 'Criado em', field: 'createdAt', component: DateFormattedComponent, sort: '' },
    {
      header: 'QRCode',
      field: 'qrCode',
      component: ImageComponent,
      sort: '',
      specificField: 'qrCode',
      classProps: '!h-[160px] !w-[160px]'
    }
  ]

  return { tableStructure, exportPDF, componentRef, QrCodeExport }
}

export const TableExport = { QRCode: QRCodeTable }
