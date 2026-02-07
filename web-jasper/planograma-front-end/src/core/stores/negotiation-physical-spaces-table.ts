import { defineStore } from 'pinia'
import { ref } from 'vue'

import type { DuplicateNegotiation } from '../model/models/negotiation-physical-spaces'

export const useNegotiationPhysicalSpacesModals = defineStore(
  'negotiationPhysicalSpacesModalsStore',
  () => {
    const createPlanModal = ref(false)
    const deletePlanModal = ref(false)
    const renamePlanModal = ref(false)
    const renamePointModal = ref(false)
    const replacePlanModal = ref(false)
    const duplicateNegotiationModal = ref(false)
    const createNegotiationModal = ref(false)

    const createPointModal = ref(false)
    const editPointModal = ref(false)
    const deletePointModal = ref(false)

    const createBatchNegotiationModal = ref(false)

    const createTradeSettings = ref({
      shape: 'rectangle'
    })
    const tradePoint = ref<{
      category?: string
      classification_id?: number
      classification?: string
      keyId?: string
      tradeId?: number
    }>({
      category: undefined,
      classification: undefined,
      classification_id: undefined,
      keyId: undefined,
      tradeId: undefined
    })

    const editNegotiation = ref(false)
    const editNegotiationId = ref<number>()

    const tabValue = ref('0')

    const duplicateNegotiation = ref<DuplicateNegotiation>()

    return {
      createPlanModal,
      renamePlanModal,
      renamePointModal,
      replacePlanModal,
      duplicateNegotiationModal,
      createNegotiationModal,
      createTradeSettings,
      createPointModal,
      editPointModal,
      tradePoint,
      editNegotiation,
      editNegotiationId,
      deletePlanModal,
      tabValue,
      deletePointModal,
      createBatchNegotiationModal,
      duplicateNegotiation
    }
  }
)
