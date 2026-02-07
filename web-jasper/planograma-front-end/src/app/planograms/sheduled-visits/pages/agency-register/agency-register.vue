<script setup lang="tsx">
import { ref } from 'vue'

import TopSection from '@/core/components/top-section.vue'

import AgencyResgisterForm from './components/agency-register-form.vue'
import AgencyRegisterTable from './components/agency-register-table.vue'

const isVisibleAgencyRegister = ref(false)

function showAgencyRegisterDialogueForm() {
  isVisibleAgencyRegister.value = !isVisibleAgencyRegister.value
}
</script>

<template>
  <div class="over-x-hidden">
    <div class="flex justify-between mb-8 max-md:flex-col max-md:gap-8 over-x-hidden">
      <TopSection title="Visitas Programadas" subtitle="Cadastro de Agências" />
    </div>

    <AgencyResgisterForm v-model:model-value="isVisibleAgencyRegister" />

    <AgencyRegisterTable />
    <Button
      @click="showAgencyRegisterDialogueForm"
      unstyled
      class="fixed flex justify-center items-center bottom-8 right-8 border-[1px] border-neutral-50 dark:border-neutral-950 rounded-full h-12 w-12 text-neutral-50 bg-primary-500 hover:bg-primary-700"
    >
      <div class="pi pi-plus dark:text-neutral-950" />
    </Button>
  </div>
</template>
