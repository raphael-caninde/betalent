<script setup lang="tsx">
import { storeToRefs } from 'pinia'

import type { GondulaProduct } from '@/core/model/models/planogram-products'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'

interface GondolaProductsDetailsProps {
  pointOfSale?: boolean
}

const { isStockActive, isMarginActive, isPriceActive, isRuptureActive } = storeToRefs(
  useGondolaVisualizationStore()
)

const { pointOfSale } = defineProps<GondolaProductsDetailsProps>()
const product = defineModel<GondulaProduct>('product')

function colors() {
  if (
    !isStockActive.value &&
    !isMarginActive.value &&
    !isPriceActive.value &&
    !isRuptureActive.value
  )
    return

  if (!isRuptureActive.value) {
    return 'bg-gradient-to-r from-[#2e2e2ed0] via-[#808080ad] to-[#2e2e2ed0]'
  }
  if (pointOfSale) {
    return 'bg-success-500 bg-opacity-80'
  }

  return 'bg-danger-400 bg-opacity-80'
}
</script>

<template>
  <div
    class="w-full h-full max-h-4 bottom-0 left-0 absolute text-center text-neutral-50 font-semibold text-[8px] flex items-center justify-center z-[100]"
    :class="[colors()]"
    v-if="
      pointOfSale !== undefined ||
      isStockActive ||
      isMarginActive ||
      isPriceActive ||
      isRuptureActive
    "
  >
    <span v-if="isStockActive">{{ product?.details.stock }}</span>
    <span v-if="isMarginActive">{{
      product?.details.sales.averageMargin.toString().replace('.', ',')
    }}</span>
    <span v-if="isPriceActive">{{ product?.details.soldPrice.toString().replace('.', ',') }}</span>
  </div>
</template>
