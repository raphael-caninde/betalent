import { defineStore } from 'pinia'
import { ref } from 'vue'

import type { DuplicateNegotiation } from '../model/models/negotiation-physical-spaces'

export const useTradeControlStore = defineStore('tradeControlStore', () => {
  const editNegotiationId = ref<number>()

  const isEditTradeModal = ref(false)
  const isDuplicateTradeModal = ref(false)

  const duplicateNegotiation = ref<DuplicateNegotiation>()

  return { isEditTradeModal, editNegotiationId, isDuplicateTradeModal, duplicateNegotiation }
})
