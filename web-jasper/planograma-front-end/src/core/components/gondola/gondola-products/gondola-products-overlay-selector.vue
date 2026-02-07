<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

import type { Shelf } from '@/core/model/models/gondola-component'
import type { GondulaProduct } from '@/core/model/models/planogram-products'

const product = defineModel<GondulaProduct>('product')
const shelfStructure = defineModel<Shelf>('shelfStructure')
const contextMenuIndex = defineModel<string>('contextMenuIndex')

const shelfOverflowY = ref(false)

onMounted(() => {
  checkShelfOverflowY()
  document.addEventListener('click', checkShelfOverflowY)
})

onUnmounted(() => {
  document.removeEventListener('click', checkShelfOverflowY)
})

function checkShelfOverflowY() {
  const divHeight = document.getElementById(contextMenuIndex.value!)?.offsetHeight || 0
  const shelfHeight = shelfStructure.value!.height - 12
  const productHeight = (divHeight - 2 * product.value!.overlap) / product.value!.overlap
  shelfOverflowY.value = shelfHeight - divHeight < productHeight
}
</script>

<template>
  <div class="flex flex-col gap-1 absolute -right-1 bottom-0 translate-x-full z-20">
    <Button
      icon="pi pi-arrow-up"
      icon-class="!text-[10px]"
      label=" "
      class="bg-primary-500 rounded-full w-6 h-6 text-neutral-50 p-1 border border-neutral-50 !flex !items-center !justify-center disabled:bg-neutral-200"
      @click="product!.overlap = product!.overlap + 1"
      :disabled="shelfOverflowY"
      unstyled
    >
    </Button>
    <Button
      @click="product!.overlap = product!.overlap - 1"
      :disabled="product!.overlap === 1"
      unstyled
      icon="pi pi-arrow-down"
      icon-class="!text-[10px]"
      label=" "
      class="bg-primary-500 w-6 h-6 rounded-full flex items-center justify-center text-neutral-50 p-1 border border-neutral-50 disabled:bg-neutral-200"
    />
  </div>
</template>
