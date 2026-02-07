<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onMounted, onUnmounted } from 'vue'

import type { Structure } from '@/core/model/models/gondola-component'
import type { GondulaProduct } from '@/core/model/models/planogram-products'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { useGondolaStore } from '@/core/stores/gondola-store'

interface QuantitySelectorProps {
  index: number
  shelfIndex: number
}
const { shelfGap } = storeToRefs(useCreateGondolaStore())
const { shelfOverflowX } = storeToRefs(useGondolaStore())
const { index, shelfIndex } = defineProps<QuantitySelectorProps>()

const product = defineModel<GondulaProduct>('product')
const shelf = defineModel<{
  shelfId: string
  products: GondulaProduct[]
}>('shelf', {
  default: {
    products: [],
    shelfId: ''
  }
})
const structure = defineModel<Structure>('structure')
const shelfStructure = computed(() => structure.value![index]?.shelves[shelfIndex])

onMounted(() => {
  checkShelfOverflowX()
  document.addEventListener('click', checkShelfOverflowX)
})

onUnmounted(() => {
  document.removeEventListener('click', checkShelfOverflowX)
})

function checkShelfOverflowX() {
  let currentShelfWidth = 0
  shelf.value.products.forEach((product) => {
    if (!product) return
    const { front, imageWidth, removed } = product
    if (removed === 1) return
    currentShelfWidth = currentShelfWidth + front * imageWidth
  })
  const shelfWidth = structure.value![index].width
  const remainingWidth = shelfWidth - currentShelfWidth
  const productWidth = product.value!.imageWidth

  shelfOverflowX.value = remainingWidth < productWidth
}

const gap = computed(() => {
  if (shelfStructure.value.align === 'space-between' || shelfStructure.value.align === 'justify') {
    return shelfGap.value?.get(`${index}${shelfIndex}`) || 0
  }
  return 0
})
</script>

<template>
  <div
    class="flex flex-col gap-1 absolute bottom-0 translate-x-full z-20"
    :style="{
      right: `${gap}px`
    }"
  >
    <Button
      unstyled
      icon="pi pi-plus"
      icon-class="!text-[10px]"
      label=" "
      class="bg-primary-500 rounded-full w-6 h-6 text-neutral-50 p-1 border border-neutral-50 flex items-center justify-center disabled:bg-neutral-200"
      @click="product!.front = product!.front + 1"
      :disabled="shelfOverflowX"
    />

    <Button
      unstyled
      icon="pi pi-minus"
      icon-class="!text-[10px]"
      label=" "
      @click="product!.front = product!.front - 1"
      :disabled="product!.front === 1"
      class="bg-primary-500 rounded-full w-6 h-6 text-neutral-50 p-1 border border-neutral-50 flex items-center justify-center disabled:bg-neutral-200"
    />
  </div>
</template>
