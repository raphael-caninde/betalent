import { ref } from 'vue'

import FiletypeCsv from '@/core/components/icons/filetype-csv.vue'
import FiletypeXls from '@/core/components/icons/filetype-xls.vue'

export default function useExportTableFile(csv?: () => void, xlsx?: () => void, pdf?: () => void) {
  const exportFile = ref()

  const toggle = (event: Event) => {
    exportFile.value.toggle(event)
  }

  const items = [
    {
      label: 'PDF',
      icon: 'pi pi-print',
      command: (event: Event) => {
        if (pdf) {
          pdf()
        }

        toggle(event)
      }
    },
    {
      label: 'Excel',
      iconComponent: FiletypeXls,
      command: (event: Event) => {
        if (xlsx) {
          xlsx()
        }
        toggle(event)
      }
    },
    {
      label: 'CSV',
      iconComponent: FiletypeCsv,
      command: (event: Event) => {
        if (csv) {
          csv()
        }
        toggle(event)
      }
    }
  ]

  return {
    items,
    toggle,
    exportFile
  }
}
