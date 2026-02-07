<script setup lang="tsx">
import {
  FlDocumentPercent,
  FlDocumentTableCheckmark,
  FlDocumentTableCube,
  FlDocumentTextClock
} from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import { MainDashboardHooksFactory } from '../../infra/main-dashboard-hooks'
import type { DashboardFilters } from '../../model/models/main-dashboard'
import MainDashboardCard from './components/main-dashboard-card.vue'
import MainDashboardExecutedPlanograms from './components/main-dashboard-executed-planograms.vue'
import MainDashboardFilter from './components/main-dashboard-filter.vue'
import MainDashboardPlanogramsNotExecuted from './components/main-dashboard-planograms-not-executed.vue'
import MainDashboardTable from './components/main-dashboard-table.vue'

const { isWebjasper } = useVerifyUserGroup()
const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const { companyId, ...rest } = useFormatQueries(queries) as DashboardFilters

  return { companyId, ...rest }
})

const totalCompaniesWebjasperParams = computed(() => {
  const queries = route.query
  const { companyId } = useFormatQueries(queries) as DashboardFilters

  return { companyId }
})

const {
  useGetTotalPlanograms,
  useGetOperationalEfficiency,
  useGetExecutedPlanogram,
  useGetNotExecutedPlanogram,
  useGetTotalCompanies,
  useGetTotalStores
} = MainDashboardHooksFactory()

const { data: executedPlanograms } = useGetExecutedPlanogram(params)
const { data: planogramsNotExecuted } = useGetNotExecutedPlanogram(params)
const { data: operationalEfficiency } = useGetOperationalEfficiency(params)

const { data: totalCompanies } = useGetTotalCompanies(totalCompaniesWebjasperParams)
const { data: totalStores } = useGetTotalStores(params) // RESOLVIDO
const { data: totalPlanograms } = useGetTotalPlanograms(params)

const cardsList = computed(() => {
  return [
    {
      text: 'Planogramas Totais',
      value: `${totalPlanograms.value || 0}`,
      icon: FlDocumentTableCube
    },
    {
      text: 'Planogramas Executados',
      value: `${executedPlanograms.value || 0}`,
      icon: FlDocumentTableCheckmark
    },
    {
      text: `Planogramas Não Executados`,
      value: `${planogramsNotExecuted.value || 0}`,
      icon: FlDocumentTextClock
    },
    {
      text: '% Eficiência Operacional',
      value: `${operationalEfficiency.value || 0}%`,
      icon: FlDocumentPercent
    }
  ]
})

const cardsListWebjasper = computed(() => {
  return [
    {
      text: 'Empresas',
      value: `${totalCompanies.value || 0}`,
      icon: 'pi-building'
    },
    {
      text: 'Lojas',
      value: `${totalStores.value || 0}`,
      icon: 'pi-sitemap'
    },
    {
      text: 'Planogramas Totais',
      value: `${totalPlanograms.value || 0}`,
      icon: FlDocumentTableCube
    },
    {
      text: 'Planogramas Executados',
      value: `${executedPlanograms.value || 0}`,
      icon: FlDocumentTableCheckmark
    },
    {
      text: '% Eficiência Operacional',
      value: `${operationalEfficiency.value || 0}%`,
      icon: FlDocumentPercent
    }
  ]
})
</script>

<template>
  <TopSection
    title="Dashboard"
    subtitle="Boas vindas à Webjasper Admin"
    :filter="MainDashboardFilter"
  />

  <div class="flex justify-between gap-8 overflow-x-auto">
    <MainDashboardCard
      v-for="({ text, icon, value }, index) in isWebjasper ? cardsListWebjasper : cardsList"
      :key="index"
      :text="text"
      :value="value"
      :icon="icon"
    />
  </div>

  <div class="w-full justify-between gap-8 flex max-xl:flex-col max-xl:items-center">
    <MainDashboardExecutedPlanograms />
    <MainDashboardPlanogramsNotExecuted />
  </div>

  <MainDashboardTable />
</template>
