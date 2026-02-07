<script setup lang="tsx">
import { computed, ref } from 'vue'

import { DateHelpers } from '@/core/infra/helpers/date-helpers'

import type { Product, Supplier } from '../../../model/models/report'
import NegotiationStatus from '../../trade-control/components/negotiation-status.vue'
import FullListModal from './full-list-modal.vue'

interface DashboardCardProps {
  imageUrl?: string | null
  store: string
  classification?: string
  supplier: Supplier[]
  products: Product[]
  initialAssemblyDate: string | null
  finalAssemblyDate: string | null
  status: string
}

const props = defineProps<DashboardCardProps>()

const showFullList = ref(false)
const items = ref()
const title = ref<string>('')
const itemTitle = ref<string>('')

const joinedProducts = computed(() => {
  return props.products.map((s) => s.name).join(', ')
})

const joinedSuppliers = computed(() => {
  return props.supplier.map((s) => s.name).join(', ')
})

function handleShowFullList(listItems: Supplier[] | Product[], modalTitle: string, item: string) {
  showFullList.value = true
  items.value = listItems.map((item) => item.name)
  title.value = modalTitle
  itemTitle.value = item
}
</script>

<template>
  <div
    class="flex items-center w-full gap-5 bg-neutral-50 dark:bg-neutral-950 py-5 px-11 rounded-xl space-x-6 mb-6 h-[335px] overflow-auto"
  >
    <img
      alt="Foto do ponto de venda"
      :src="imageUrl || 'https://pplider.com.br/image/no_image.jpg'"
      class="max-w-[220px] max-h-[295px] object-contain rounded-[12px]"
    />

    <div
      class="grid grid-cols-3 gap-y-6 gap-x-4 text-sm text-neutral-600 dark:text-neutral-400 h-fit w-full min-w-[700px]"
    >
      <div class="max-h-[100px] min-w-[200px]">
        <span class="font-bold">Loja:</span>
        <div class="mt-4">{{ store }}</div>
      </div>
      <div class="h-[100px] min-w-[200px]">
        <span class="font-bold">Classificação:</span>
        <div class="mt-4">{{ classification }}</div>
      </div>
      <div class="h-[100px] min-w-[200px]">
        <span class="font-bold">Fornecedor:</span>
        <div class="mt-4">
          <p class="line-clamp-2">{{ joinedSuppliers }}</p>
          <button
            @click="
              () => handleShowFullList(supplier, 'Fornecedores desta Negociação', 'Fornecedor')
            "
            class="text-primary-600 hover:text-primary-800 ml-1 focus:outline-none"
          >
            Ver mais
          </button>
        </div>
      </div>

      <div class="h-[100px] min-w-[200px]">
        <span class="font-bold">Produto:</span>
        <div class="mt-4">
          <div>
            <p class="line-clamp-2">{{ joinedProducts }}</p>

            <button
              @click="() => handleShowFullList(products, 'Produtos desta Negociação', 'Produto')"
              class="text-primary-600 hover:text-primary-800 ml-1 focus:outline-none"
            >
              Ver mais
            </button>
          </div>
        </div>
      </div>
      <div class="h-[100px] min-w-[200px]">
        <span class="font-bold text-nowrap">Início/fim da montagem:</span>
        <div class="mt-4">
          {{ DateHelpers.isoToLocaleDateString(initialAssemblyDate) }} -
          {{ DateHelpers.isoToLocaleDateString(finalAssemblyDate) }}
        </div>
      </div>
      <div class="h-[100px] min-w-[200px]">
        <span class="font-bold">Status:</span>
        <div class="mt-4">
          <NegotiationStatus :status="status" />
        </div>
      </div>
    </div>
  </div>
  <FullListModal
    v-model:show-full-list="showFullList"
    :items="items"
    :title="title"
    :item-title="itemTitle"
  />
</template>
