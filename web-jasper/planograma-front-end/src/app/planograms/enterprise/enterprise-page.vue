<script setup lang="ts">
import TopSection from '@/core/components/top-section.vue'

import EnterpriseFilter from '../enterprise/components/enterprise-filter.vue'
import EnterpriseTable from './components/enterprise-table.vue'
</script>

<template>
  <div class="over-x-hidden">
    <TopSection title="Empresas" subtitle="Todas as Empresas" :filter="EnterpriseFilter" />
    <EnterpriseTable />
  </div>
</template>
