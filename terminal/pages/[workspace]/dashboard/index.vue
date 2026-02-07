<script setup lang="ts">
import { MAP_IMAGE_URL } from '~/utils/constants'
import { ChartSpline } from 'lucide-vue-next'
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'
import { useLoggedUserInfo } from '~/composables/user/use-logged-user-info'

definePageMeta({
  breadcrumb: [{ label: 'Dashboard', to: '/dashboard' }],
})

useHead({
  title: 'Mapa de Serviços',
})

const route = useRoute()
const firstLoad = ref(true)
const { role } = useLoggedUserInfo()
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
    number: item.number,
  })),
)

const canViewMetrics = computed(() => {
  if (!role.value) return false
  return ['ADMINISTRATOR', 'MAINTENANCE'].includes(role.value)
})
</script>

<template>
  <section class="relative flex min-h-screen flex-col items-center justify-center">
    <DashboardCardLegendMap />
    <MapImageClick :image-src="MAP_IMAGE_URL" :points="points" :readonly="true" />
    <NuxtLink :to="`${route.path}/metricas`">
      <UiButton
        v-if="canViewMetrics"
        variant="outline"
        size="icon"
        class="absolute top-4 left-4 cursor-pointer bg-black hover:bg-black/80"
      >
        <ChartSpline color="white" />
      </UiButton>
    </NuxtLink>
  </section>
</template>
