import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface SupplierModalSettings {
  visible: boolean
  items?: string[]
  title?: string
  label?: string
}

export const useDashboardTradeStore = defineStore('dashboardTradeStore', () => {
  const supplierModalSettings = ref<SupplierModalSettings>({
    visible: false,
    items: undefined,
    title: undefined,
    label: undefined
  })

  function $reset() {
    supplierModalSettings.value = {
      visible: false,
      items: undefined,
      title: undefined,
      label: undefined
    }
  }

  return { supplierModalSettings, $reset }
})
