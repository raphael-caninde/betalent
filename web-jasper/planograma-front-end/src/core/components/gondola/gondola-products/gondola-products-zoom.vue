<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { onMounted, onUnmounted, useTemplateRef } from 'vue'

import type { GondulaProduct } from '@/core/model/models/planogram-products'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'

const { isZoomActive } = storeToRefs(useGondolaVisualizationStore())

const product = defineModel<GondulaProduct>('product')
const contextMenuIndex = defineModel<string>('contextMenuIndex')
const productZoom = useTemplateRef('productZoom')
const publicZoom = defineModel<boolean>('publicZoom', {
  default: false
})

onMounted(() => {
  const gondolaProducts = document.getElementById(contextMenuIndex.value!)
  gondolaProducts?.addEventListener('mouseover', showZoom)
  gondolaProducts?.addEventListener('mousedown', hideZoom)

  gondolaProducts?.addEventListener('mouseleave', hideZoom)
  gondolaProducts?.addEventListener('mouseup', showZoom)
})

onUnmounted(() => {
  const gondolaProducts = document.getElementById(contextMenuIndex.value!)
  gondolaProducts?.removeEventListener('mouseover', showZoom)

  gondolaProducts?.removeEventListener('mouseleave', hideZoom)
})

function showZoom(event: MouseEvent) {
  if (!isZoomActive.value) return
  productZoom?.value?.show(event)
}

function hideZoom() {
  if (!isZoomActive.value) return
  productZoom?.value?.hide()
}
</script>

<template>
  <Popover ref="productZoom" class="scale-[0.8] max-md:scale-50">
    <div class="rounded-xl bg-neutral-50 dark:bg-neutral-950 dark:text-neutral-50 text-neutral-950">
      <div class="w-[400px] px-4 py-3">
        <div class="w-full flex">
          <div v-if="!publicZoom" class="flex flex-col gap-2">
            <p>Produto ID: {{ product?.productClientId }}</p>
            <p>Preço Venda: {{ product?.details.soldPrice }}</p>
            <p>QTD Vendida: {{ product?.details.sales.soldQuantity }}</p>
            <p>Venda em R$: {{ product?.details.sales.totalSold }}</p>
            <p>Custo Médio: {{ product?.details.sales.averageCost }}</p>
            <p>Preço Médio: {{ product?.details.sales.averagePrice }}</p>
            <p>Margem Média: {{ product?.details.sales.averageMargin }}</p>
            <p>Estoque: {{ product?.details.stock }}</p>
          </div>
          <div class="mx-auto">
            <img
              :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${product?.ean}`"
              :alt="product?.description"
              class="h-[200px] w-auto max-w-[160px] object-contain"
            />
          </div>
        </div>
        <div class="text-center mt-6 font-bold text-neutral-500 flex flex-col gap-2">
          <p>{{ product?.details.description }}</p>
          <p>EAN: {{ product?.ean }}</p>
        </div>
      </div>
    </div>
  </Popover>
</template>
