<script setup lang="tsx">
import TopSectionTrade from '@/core/components/top-section-trade.vue'

import ContainerDashboardCards from './components/container-dashboard-cards.vue'
import DashboardValidityFilter from './components/dashboard-validity-filter.vue'
import ProductsToExpireChart from './components/products-to-expire-chart.vue'
import TotalExpiredProductsChart from './components/total-expired-products-chart.vue'
</script>

<template>
  <TopSectionTrade
    subtitle="Controle de Validade - Dashboard"
    title="Visão Geral"
    :filter="DashboardValidityFilter"
  />

  <ContainerDashboardCards />

  <div class="flex flex-col gap-7 mb-8 max-xl:flex-row">
    <ProductsToExpireChart />
  </div>

  <TotalExpiredProductsChart />
</template>
