import { defineStore } from 'pinia'
import { ref } from 'vue'

import type { Product } from '../model/models/planogram-products'

export const useAuditingStore = defineStore('auditingStore', () => {
  const productsOnPDV = ref()
  const productsOnRupture = ref()
  const auditingProducts = ref<Map<number, Product>>()
  const modifiedProducts = ref<Set<number>>(new Set())

  function $reset() {
    productsOnPDV.value = undefined
    productsOnRupture.value = undefined
    auditingProducts.value = undefined
    modifiedProducts.value = new Set()
  }

  return { productsOnPDV, productsOnRupture, auditingProducts, modifiedProducts, $reset }
})
