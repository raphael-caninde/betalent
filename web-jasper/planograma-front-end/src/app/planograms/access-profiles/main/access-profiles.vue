<script setup lang="tsx">
import { SuFiltering } from '@kalimahapps/vue-icons'
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import type { AccessProfileSelectedOptions } from '@/infra/models/planogram/access-profile'

import AccessProfilesFilter from './components/access-profiles-filter.vue'
import AccessProfilesTable from './components/access-profiles-table.vue'

const route = useRoute()

const { isWebjasper } = useVerifyUserGroup()

onMounted(() => {
  const queries = route.query as AccessProfileSelectedOptions

  selectedOptions.value = {
    companyId: Number(queries?.companyId) || undefined,
    storeId: Number(queries?.storeId) || undefined
  }
})

const selectedOptions = ref<AccessProfileSelectedOptions>({
  companyId: undefined,
  storeId: undefined
})

const hasFilters = computed(() => {
  const queries = route.query as AccessProfileSelectedOptions

  return !queries?.companyId
})
</script>

<template>
  <TopSection
    title="Perfis de acesso"
    subtitle="Listagem com os Perfis de Acesso"
    :filter="isWebjasper ? AccessProfilesFilter : undefined"
    v-model:selected-options="selectedOptions"
  />

  <EmptyFilter
    v-if="hasFilters && isWebjasper"
    title="Realize um filtro para começar"
    subtitle="Comece clicando em filtros e selecione a empresa desejada"
    :icon="SuFiltering"
  />
  <AccessProfilesTable v-else />
</template>
