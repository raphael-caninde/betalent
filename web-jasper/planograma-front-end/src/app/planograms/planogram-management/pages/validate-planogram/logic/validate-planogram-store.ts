import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useValidatePlanogramStore = defineStore('validatePlanogramStore', () => {
  const planogramId = ref()
  const storeId = ref()
  const validatePlanogramDialog = ref(false)
  const revisionPlanogramDialog = ref(false)

  function $reset() {
    planogramId.value = undefined
    storeId.value = undefined
    validatePlanogramDialog.value = false
    revisionPlanogramDialog.value = false
  }

  return { storeId, planogramId, validatePlanogramDialog, revisionPlanogramDialog, $reset }
})
