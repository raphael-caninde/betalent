import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useRetailMediaStore = defineStore('retailMediaStore', () => {
  const createNegotiationModal = ref(false)
  const savedNegotiationModal = ref(false)
  const saveNegotiationModal = ref(false)
  const deleteNegotiationModal = ref(false)
  const deleteNegotiationItemModal = ref(false)
  const generateContractModal = ref(false)
  const viewContractModal = ref(false)
  const addItemModal = ref(false)
  const showSendEmailModa = ref(false)
  const cancelNegotiationModal = ref(false)
  const activeNegotiationModal = ref(false)
  const showShareDialog = ref(false)
  const contractNegotiationType = ref()
  const contractNegotiationId = ref()
  const editItemModal = ref(false)
  const selectedRetailMediaItem = ref()

  const duplicateNegotiationModal = ref(false)
  const duplicateNegotiation = ref<{
    supplier?: string
    category?: string
    items?: any
  }>({
    supplier: undefined,
    category: undefined,
    items: undefined
  })

  return {
    createNegotiationModal,
    generateContractModal,
    viewContractModal,
    savedNegotiationModal,
    saveNegotiationModal,
    duplicateNegotiationModal,
    addItemModal,
    deleteNegotiationModal,
    deleteNegotiationItemModal,
    showSendEmailModa,
    cancelNegotiationModal,
    activeNegotiationModal,
    showShareDialog,
    contractNegotiationId,
    contractNegotiationType,
    editItemModal,
    duplicateNegotiation,
    selectedRetailMediaItem
  }
})
