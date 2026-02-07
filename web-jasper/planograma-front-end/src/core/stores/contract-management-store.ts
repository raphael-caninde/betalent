import { defineStore } from 'pinia'
import { ref } from 'vue'
export const useContractManagementModals = defineStore('contractManagementModalsStore', () => {
  const createContractModal = ref(false)
  const attachContractModal = ref(false)
  const deleteContractModal = ref(false)
  const selectedContractId = ref()
  return { createContractModal, attachContractModal, deleteContractModal, selectedContractId }
})
