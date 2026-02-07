<script setup lang="ts">
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'
import { MAP_IMAGE_URL } from '~/utils/constants'

definePageMeta({
  breadcrumb: [{ label: 'Dashboard', to: '/dashboard' }],
  layout: false,
})

useHead({
  title: 'Ordens de Serviço',
})

const firstLoad = ref(true)
const hotServiceApi = useServiceOrdersApi()
const filters = computed(() => {
  return {
    status: 'EM ANDAMENTO',
  }
})

const { data: serviceOrders, execute: fetchServiceOrders, refresh } = hotServiceApi.getServiceOrders(filters)

let refreshInterval: NodeJS.Timeout

onMounted(async () => {
  await fetchServiceOrders()
  firstLoad.value = false
  refreshInterval = setInterval(refresh, 30000)
})

onUnmounted(() => {
  clearInterval(refreshInterval)
})

const points = computed(() =>
  (serviceOrders.value?.data ?? []).map((item) => ({
    x: Number(item.longitude),
    y: Number(item.latitude),
    color: item.colors,
    serviceOrderId: item.id,
  })),
)
</script>

<template>
  <section class="relative flex min-h-screen flex-col items-center justify-center">
    <DashboardCardLegendMap class="top-4 left-4" />
    <MapImageClick :image-src="MAP_IMAGE_URL" :points="points" :readonly="true" />
  </section>
</template>
