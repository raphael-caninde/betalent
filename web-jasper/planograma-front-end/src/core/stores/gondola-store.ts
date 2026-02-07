import { defineStore } from 'pinia'
import { ref } from 'vue'

import type { GondulaProduct } from '../model/models/planogram-products'

export const useGondolaStore = defineStore('gondolaStore', () => {
  const shelfClipboard = ref<string | null>(null)
  const productClipboard = ref<string | null>(null)
  const moduleClipboard = ref<string | null>(null)
  const structureModuleClipboard = ref<string | null>(null)

  const cutModuleIndex = ref(-1)
  const cutShelfIndex = ref(-1)
  const cutProductIndex = ref(-1)

  const contextMenu = ref<{
    id: null | string
    productId: null | string
    index: null | string
    shelfIndex: null | string
    productIndex: null | string
    position: { x: number; y: number }
  }>({
    id: null,
    productId: null,
    index: null,
    shelfIndex: null,
    productIndex: null,
    position: { x: 0, y: 0 }
  })

  const productSelected = ref<GondulaProduct>()
  const productIndex = ref<number>()
  const addProductVisible = ref(false)
  const createModuleVisible = ref(false)

  const shelfOverflowX = ref(false)
  return {
    productClipboard,
    shelfClipboard,
    moduleClipboard,
    structureModuleClipboard,
    cutModuleIndex,
    cutShelfIndex,
    cutProductIndex,
    contextMenu,
    productSelected,
    productIndex,
    addProductVisible,
    createModuleVisible,
    shelfOverflowX
  }
})

export const useGondolaVisualizationStore = defineStore('gondolaVisualization', () => {
  const isZoomActive = ref(false)
  const isStockActive = ref(false)
  const isMarginActive = ref(false)
  const isPriceActive = ref(false)
  const isRuptureActive = ref(false)
  const isOverlayActive = ref(false)

  const isHistoryVisible = ref(false)

  function $reset() {
    isZoomActive.value = false
    isStockActive.value = false
    isMarginActive.value = false
    isPriceActive.value = false
    isOverlayActive.value = false
    isRuptureActive.value = false
  }

  return {
    isZoomActive,
    isStockActive,
    isMarginActive,
    isPriceActive,
    isOverlayActive,
    isRuptureActive,
    isHistoryVisible,
    $reset
  }
})

export const useGondolaEditProductStore = defineStore('gondolaEditProduct', () => {
  const product = ref<GondulaProduct>()
  const editProductModal = ref(false)
  const index = ref<{ productIndex?: number; shelfIndex?: number; moduleIndex?: number }>({
    productIndex: undefined,
    shelfIndex: undefined,
    moduleIndex: undefined
  })

  return {
    product,
    editProductModal,
    index
  }
})
