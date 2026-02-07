<script setup lang="ts">
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'

definePageMeta({
  breadcrumb: [
    { label: 'Dashboard', to: '/dashboard' },
    {
      label: 'Estatísticas',
      to: '/metricas',
    },
  ],
})

useHead({
  title: 'Estatísticas',
})

const selectedPeriod = ref<string>('seven-days')

const dateRange = ref<{ start?: Date; end?: Date }>({})

const filters = computed(() => {
  return {
    start: dateRange.value.start ? dateRange.value.start.toISOString().split('T')[0] : undefined,
    end: dateRange.value.end ? dateRange.value.end.toISOString().split('T')[0] : undefined,
  }
})

const updateDateRange = (period: string) => {
  const endDate = new Date()
  const startDate = new Date()

  endDate.setHours(23, 59, 59, 999)
  startDate.setHours(0, 0, 0, 0)

  switch (period) {
    case 'seven-days':
      startDate.setDate(startDate.getDate() - 7)
      break
    case 'thirty-days':
      startDate.setDate(startDate.getDate() - 30)
      break
    case 'ninety-days':
      startDate.setDate(startDate.getDate() - 90)
      break
    default:
      dateRange.value = { start: undefined, end: undefined }
      return
  }

  dateRange.value = { start: startDate, end: endDate }
}

watch(
  selectedPeriod,
  (newPeriod) => {
    updateDateRange(newPeriod)
  },
  { immediate: true },
)

const hotServiceApi = useServiceOrdersApi()
const { data: serviceOrderStats, execute: fetchStats } = hotServiceApi.getStatsServiceOrders(filters)

const isLoadingStats = ref(true)

watch(
  filters,
  async () => {
    isLoadingStats.value = true
    await fetchStats()
    isLoadingStats.value = false
  },
  { immediate: true },
)

const activityStats = computed(() => {
  if (!serviceOrderStats.value) return []
  const stats = serviceOrderStats.value
  return [
    { name: stats.activityCriticalPlanned.label, total: Number(stats.activityCriticalPlanned.value) },
    { name: stats.activityCriticalUnplanned.label, total: Number(stats.activityCriticalUnplanned.value) },
    { name: stats.activityEmergency.label, total: Number(stats.activityEmergency.value) },
  ].filter((item) => item.total > 0)
})

const levelStats = computed(() => {
  if (!serviceOrderStats.value) return []
  const stats = serviceOrderStats.value
  return [
    { name: stats.level1.label, total: Number(stats.level1.value) },
    { name: stats.level2.label, total: Number(stats.level2.value) },
    { name: stats.level3.label, total: Number(stats.level3.value) },
  ].filter((item) => item.total > 0)
})

const riskStats = computed(() => {
  if (!serviceOrderStats.value) return []
  const stats = serviceOrderStats.value
  return [
    { name: stats.risksElectrical.label, total: Number(stats.risksElectrical.value) },
    { name: stats.risksMovementLoad.label, total: Number(stats.risksMovementLoad.value) },
    { name: stats.risksMovementHeight.label, total: Number(stats.risksMovementHeight.value) },
    { name: stats.risksExcavation.label, total: Number(stats.risksExcavation.value) },
    { name: stats.risksConfinedSpace.label, total: Number(stats.risksConfinedSpace.value) },
    { name: stats.risksToxicFlammable.label, total: Number(stats.risksToxicFlammable.value) },
    { name: stats.risksNitrogen.label, total: Number(stats.risksNitrogen.value) },
  ].filter((item) => item.total > 0)
})

const serviceTypeStats = computed(() => {
  if (!serviceOrderStats.value) return []
  const stats = serviceOrderStats.value
  return [
    { name: stats.serviceCold.label, total: Number(stats.serviceCold.value) },
    { name: stats.serviceHot.label, total: Number(stats.serviceHot.value) },
  ].filter((item) => item.total > 0)
})

const companyStats = computed(() => {
  if (!serviceOrderStats.value?.companies.value) return []
  return serviceOrderStats.value.companies.value
    .map((company) => ({
      name: company.name,
      total: company.value,
    }))
    .filter((item) => item.total > 0)
})

const valueFormatter = (tick: number | Date) =>
  typeof tick === 'number' ? new Intl.NumberFormat('us').format(tick).toString() : ''
</script>

<template>
  <div v-if="isLoadingStats" class="my-4 grid grid-cols-3 grid-rows-2 gap-4">
    <UiSkeleton v-for="i in 6" :key="i" class="h-64 w-full" />
  </div>

  <div v-else class="grid grid-cols-3 grid-rows-2 gap-4 p-5">
    <UiCard>
      <UiCardHeader class="flex justify-between">
        <div class="grid flex-1 gap-1">
          <UiCardTitle>Ordens de Serviço por Atividade</UiCardTitle>
          <UiCardDescription>Tipos de atividade das O.S.</UiCardDescription>
        </div>
      </UiCardHeader>
      <UiCardContent class="my-auto flex flex-col">
        <UiDonutChart
          index="name"
          category="total"
          :data="activityStats"
          :value-formatter="valueFormatter"
          :colors="['orange', 'red', 'yellow']"
        />
      </UiCardContent>
    </UiCard>

    <UiCard>
      <UiCardHeader class="flex justify-between">
        <div class="grid flex-1 gap-1">
          <UiCardTitle>Ordens de Serviço por Nível</UiCardTitle>
          <UiCardDescription>Níveis de criticidade das O.S.</UiCardDescription>
        </div>
      </UiCardHeader>
      <UiCardContent class="my-auto flex flex-col">
        <UiDonutChart
          index="name"
          category="total"
          :data="levelStats"
          :value-formatter="valueFormatter"
          :colors="['green', 'blue', 'indigo']"
        />
      </UiCardContent>
    </UiCard>

    <UiCard>
      <UiCardHeader class="flex justify-between">
        <div class="grid flex-1 gap-1">
          <UiCardTitle>Ordens de Serviço por Risco</UiCardTitle>
          <UiCardDescription>Riscos envolvidos nas O.S.</UiCardDescription>
        </div>
      </UiCardHeader>
      <UiCardContent class="my-auto flex flex-col">
        <UiDonutChart
          index="name"
          category="total"
          :data="riskStats"
          :value-formatter="valueFormatter"
          :colors="['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'purple']"
        />
      </UiCardContent>
    </UiCard>

    <UiCard>
      <UiCardHeader class="flex justify-between">
        <div class="grid flex-1 gap-1">
          <UiCardTitle>Ordens de Serviço por Tipo</UiCardTitle>
          <UiCardDescription>Tipos de serviço (quente/frio)</UiCardDescription>
        </div>
      </UiCardHeader>
      <UiCardContent class="my-auto flex flex-col">
        <UiDonutChart
          index="name"
          category="total"
          :data="serviceTypeStats"
          :value-formatter="valueFormatter"
          :colors="['cyan', 'red']"
        />
      </UiCardContent>
    </UiCard>

    <UiCard>
      <UiCardHeader class="flex justify-between">
        <div class="grid flex-1 gap-1">
          <UiCardTitle>Ordens de Serviço por Empresa</UiCardTitle>
          <UiCardDescription>Distribuição de O.S. por empresa</UiCardDescription>
        </div>
      </UiCardHeader>
      <UiCardContent class="my-auto flex flex-col">
        <UiDonutChart
          index="name"
          category="total"
          :data="companyStats"
          :value-formatter="valueFormatter"
          :colors="['pink', 'blue', 'yellow', 'cyan', 'purple']"
        />
      </UiCardContent>
    </UiCard>
    <UiCard>
      <UiCardHeader class="flex justify-between">
        <div class="grid flex-1 gap-1">
          <UiCardTitle>Total de Ordens de Serviço</UiCardTitle>
          <UiCardDescription>Número total no período</UiCardDescription>
        </div>
      </UiCardHeader>
      <UiCardContent class="my-auto flex flex-col items-center justify-center">
        <span class="text-6xl font-bold">{{ serviceOrderStats?.total.value ?? '0' }}</span>
      </UiCardContent>
    </UiCard>
  </div>
</template>
