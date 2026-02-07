<script setup lang="tsx">
import { storeToRefs } from 'pinia'

import { useDashboardTradeStore } from '@/core/stores/dashboard-trade-store'

const { supplierModalSettings } = storeToRefs(useDashboardTradeStore())
</script>
<template>
  <Dialog
    v-model:visible="supplierModalSettings.visible"
    modal
    class="!max-h-[95dvh] xl: w-[90dvw]"
  >
    <template #header>
      <div class="flex justify-center items-center w-full">
        <span class="text-lg font-semibold">{{ supplierModalSettings?.title }}</span>
      </div>
    </template>
    <ul class="grid grid-cols-1 md:grid-cols-2 gap-4 justify-self-center">
      <li
        v-for="(item, index) in supplierModalSettings?.items"
        :key="index"
        class="flex items-start mr-10"
      >
        <span class="font-semibold mr-2 text-neutral-600">•</span>
        <span class="font-semibold text-neutral-600">{{ supplierModalSettings?.label }}</span>
        <span class="ml-2 text-neutral-600">{{ item }}</span>
      </li>
    </ul>
  </Dialog>
</template>
