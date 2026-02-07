<script setup lang="tsx">
import Button from 'primevue/button'
import { computed, ref } from 'vue'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSectionTrade from '@/core/components/top-section-trade.vue'

import { useGetOpportunities } from '../../model/hooks/use-get-opportunities'
import type { Opportunity } from '../../model/models/opportuny'
import RegisterOpportunityModal from './components/register-opportunity-modal.vue'
import RegistrationOpportunyTable from './components/registration-opportuny-table.vue'

const params = computed(() => {
  return {}
})

const { data: opportunities } = useGetOpportunities(params)

const isRegisterModalOpen = ref(false)
const opportunitySelected = ref<Opportunity | null>(null)

const toggleModal = () => {
  isRegisterModalOpen.value = !isRegisterModalOpen.value
}
</script>

<template>
  <TopSectionTrade title="Cadastro de Oportunidades" subtitle="Central de Negociações" />

  <div class="pb-[88px]">
    <div class="fixed bottom-8 right-8 z-50">
      <Button
        class="!rounded-full !h-12 !w-12 !p-0 flex justify-center items-center text-neutral-50 bg-primary-500 hover:bg-primary-700"
        icon="pi pi-plus"
        @click="toggleModal"
      />
    </div>

    <div v-if="opportunities?.data.length">
      <RegistrationOpportunyTable />
    </div>

    <EmptyFilter
      title="Clique em “+” para adicionar uma oportunidade"
      subtitle='Comece clicando em "+” e adicione uma oportunidade para negociação'
      icon="pi pi-plus"
      v-else
    />

    <RegisterOpportunityModal
      v-model:isVisibleRegisterOpportunity="isRegisterModalOpen"
      v-model:opportunity="opportunitySelected"
    />
  </div>
</template>
