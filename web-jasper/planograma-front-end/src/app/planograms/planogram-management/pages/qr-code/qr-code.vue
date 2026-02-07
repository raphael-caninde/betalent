<script setup lang="ts">
import { CaQrCode } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { QrCodeSelectedOptions } from '../../model/models/qr-code'
import QrCodeFilter from '../qr-code/components/qr-code-filter.vue'
import QrCodeTable from '../qr-code/components/qr-code-table.vue'

const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query
  const { planogramIds, storeIds } = useFormatQueries(queries) as QrCodeSelectedOptions
  if (!planogramIds || !storeIds) return
  return planogramIds?.length > 0 || storeIds?.length > 0
})
</script>

<template>
  <div class="over-x-hidden">
    <TopSection
      title="Gestão de Planogramas"
      subtitle="Visualizar QR Code"
      :filter="QrCodeFilter"
    />

    <EmptyFilter
      v-if="!hasFilters"
      title="Sem QRCode"
      subtitle="No momento, você não tem qrcodes para visualizar."
      :icon="CaQrCode"
    />

    <QrCodeTable v-else />
  </div>
</template>

<style scoped>
.filter-enter-active,
.filter-leave-active {
  transition: all 500ms ease;
}

.filter-enter-from,
.filter-leave-to {
  transform: translateX(100%);
}
</style>
