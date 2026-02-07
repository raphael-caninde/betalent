<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'

import GondolaProductsZoom from '@/core/components/gondola/gondola-products/gondola-products-zoom.vue'
import type { GondulaProduct } from '@/core/model/models/planogram-products'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

const startDrag = (event: DragEvent, product: GondulaProduct) => {
  event.dataTransfer!.dropEffect = 'move'
  event.dataTransfer!.effectAllowed = 'move'
  const productHeight = document.getElementById(`${product.details.id}`)?.offsetHeight

  const productToStringify = JSON.stringify(product)
  const productHeightToStringify = JSON.stringify(productHeight)

  event.dataTransfer?.setData('product', productToStringify)
  event.dataTransfer?.setData('productHeight', productHeightToStringify)
}

const { productsAdded, productsToInsert, productsDelete, productsLowPerformance } =
  storeToRefs(useCreateGondolaStore())

const added = computed(() => {
  return Array.from(productsAdded.value.values())
})

const toInsert = computed(() => {
  return Array.from(productsToInsert.value.values())
})

const deleted = computed(() => {
  return Array.from(productsDelete.value.values())
})

const lowPerformance = computed(() => {
  return Array.from(productsLowPerformance.value.values())
})

const areas = [
  { title: 'Produtos Excluídos', productsList: deleted },
  { title: 'Produtos com baixa performance', productsList: lowPerformance },
  { title: 'Produtos Adicionados', productsList: added },
  { title: 'Produtos para Inserir', productsList: toInsert }
]

const menu = ref()

const productSelected = ref<{ id: number; section: string }>()

const items = ref([
  {
    label: 'Excluir Produto',
    icon: 'pi pi-trash',
    command: () => {
      if (productSelected.value?.section === 'Produtos Excluídos') {
        const productExist = productsDelete.value.get(productSelected.value.id)
        if (!productExist) return

        productsDelete.value.delete(productSelected.value.id)
      }

      if (productSelected.value?.section === 'Produtos com baixa performance') {
        const productExist = productsLowPerformance.value.get(productSelected.value.id)
        if (!productExist) return

        productsLowPerformance.value.delete(productSelected.value.id)
      }

      if (productSelected.value?.section === 'Produtos para Inserir') {
        const productExist = productsToInsert.value.get(productSelected.value.id)
        if (!productExist) return

        productsToInsert.value.delete(productSelected.value.id)
      }
    }
  }
])

const onImageRightClick = (event: MouseEvent, id: number, section: string) => {
  if (section === 'Produtos Adicionados') return
  menu.value.show(event)
  productSelected.value = {
    id,
    section
  }
}
</script>

<template>
  <div
    class="w-full bg-neutral-50 dark:bg-neutral-950 rounded-xl mt-10 p-5 flex gap-4 overflow-auto"
  >
    <div
      class="w-[33%] overflow-hidden border-r border-dashed border-neutral-600 pr-4"
      v-for="({ title, productsList }, indexArea) in areas"
      :key="indexArea"
    >
      <p class="text-[10px]">{{ title }}</p>

      <div class="flex py-2 overflow-auto gap-5 px-2">
        <div
          class="w-[50px] h-[90px] min-w-[50px] relative rounded-md border-2 border-neutral-900 flex items-center justify-center"
          v-for="(product, index) in productsList.value"
          :key="index"
          :id="`${index}${product.ean}`"
        >
          <div
            class="w-fit h-fit cursor-pointer"
            draggable="true"
            @dragstart="startDrag($event, product)"
          >
            <img
              @contextmenu="(event) => onImageRightClick(event, product.details.id, title)"
              class="min-h-0 h-auto m-[1px]"
              :style="{
                width: product.imageWidth,
                minWidth: `${product.imageWidth < 6 ? '20' : product.imageWidth}px`,
                maxWidth: `${product.imageWidth < 6 ? '20' : product.imageWidth}px`
              }"
              :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${product.ean}`"
              alt=""
              :id="`${product.details.id}`"
            />
          </div>
          <span class="bg-primary-500 absolute rounded-full -top-3 -right-4 p-1 text-[10px] hidden"
            >20</span
          >
          <span
            class="absolute bottom-0 py-1 bg-neutral-50 dark:bg-neutral-950"
            v-if="product.newProduct === 1"
            ><p
              class="text-[10px] bg-success-500 bg-opacity-40 rounded-full text-success-500 py-1 px-2"
            >
              Novo
            </p></span
          >
          <GondolaProductsZoom :product="product" :context-menu-index="`${index}${product.ean}`" />
        </div>
      </div>
    </div>

    <ContextMenu ref="menu" :model="items" />
  </div>
</template>
