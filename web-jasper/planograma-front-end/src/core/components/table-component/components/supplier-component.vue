<script setup lang="tsx">
import { storeToRefs } from 'pinia'

import type { Supplier } from '@/app/trade/monitoring-and-reporting/model/models/report'
import { useDashboardTradeStore } from '@/core/stores/dashboard-trade-store'

const { supplierModalSettings } = storeToRefs(useDashboardTradeStore())

const supplier = defineModel<Supplier[]>({ required: true })

const truncateList = (items?: Supplier[]) => {
  const joinedItems = items?.map((s) => s.name).join(', ')
  const truncatedItems = joinedItems?.substring(0, 20) + '...'
  return truncatedItems
}

function handleShowFullList(listItems: Supplier[], modalTitle: string, item: string) {
  if (!listItems) return
  const joinedSuppliers = listItems.map((s) => s.name)
  supplierModalSettings.value.visible = true
  supplierModalSettings.value.items = joinedSuppliers
  supplierModalSettings.value.title = modalTitle
  supplierModalSettings.value.label = item
}
</script>

<template>
  <div v-if="supplier">
    {{ truncateList(supplier) }}
    <button
      @click="() => handleShowFullList(supplier, 'Fornecedores desta Negociação', 'Fornecedor')"
      class="text-primary-600 hover:text-primary-800 ml-1 focus:outline-none"
    >
      Ver mais
    </button>
  </div>
  <div v-else class="flex items-center justify-center">-</div>
</template>
