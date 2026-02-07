<script setup lang="tsx">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'

import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import { useGetDashboardValidityControl } from '../../model/hooks/use-get-dashboard-validity'
import CardGraphic from './card-graphic.vue'

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const { ean, ...rest } = useFormatQueries(queries)

  return {
    ean,
    ...rest
  }
})

const { data: dashboardData } = useGetDashboardValidityControl(params)

watch([dashboardData], () => {})
</script>

<template>
  <div class="flex gap-4 flex-row py-4 w-full overflow-auto mb-9">
    <CardGraphic v-if="!params.ean" title="Lojas" :value="dashboardData?.stores.value" />
    <CardGraphic
      title="Produtos à Vencer (3 dias)"
      :value="dashboardData?.products_expiring_in_3_days.value"
    />
    <CardGraphic
      title="Produtos Vencidos"
      :value="dashboardData?.expired_products.value"
      :percentage="dashboardData?.expired_products.percentage_change"
    />
    <CardGraphic
      v-if="!params.ean"
      title="Produtos com  Shelf Life curtos"
      :value="dashboardData?.products_with_short_shelf_life.value"
      :percentage="dashboardData?.products_with_short_shelf_life.percentage_change"
    />
  </div>
</template>
