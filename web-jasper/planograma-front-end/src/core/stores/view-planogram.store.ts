import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useViewPlanogramStore = defineStore('viewPlanogramStore', () => {
  const searchEan = ref()
  const search = ref()
  const ean = ref()
  const changeStatusFoundProduct = ref(false)

  return {
    search,
    searchEan,
    ean,
    changeStatusFoundProduct
  }
})
