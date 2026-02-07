<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

import ChevronUpIcon from '@/core/components/icons/chevron-up-icon.vue'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

const isExpanded = ref(false)

const { marketStructure, marketStructureOptions } = storeToRefs(useCreateGondolaStore())
</script>

<template>
  <div
    class="bg-neutral-50 dark:bg-neutral-950 w-full p-4 rounded-xl relative overflow-hidden transition-all duration-1000 ease-in-out"
    :style="{ height: isExpanded ? `320px` : '50px' }"
  >
    <div class="flex justify-between">
      <p class="font-medium mb-5">Estrutura Mercadológico</p>
      <Button
        @click="isExpanded = !isExpanded"
        unstyled
        class="top-[15px] -left-[25px] flex items-center justify-center min-w-[25px] max-w-[25px] min-h-[25px] max-h-[25px] bg-neutral-50 dark:bg-neutral-950 rounded-l-full"
      >
        <ChevronUpIcon
          class="transition-all duration-1000 ease-in-out"
          :class="['stroke-primary-500 w-5', isExpanded ? 'rotate-180' : 'rotate-0']"
        />
      </Button>
    </div>

    <div class="grid grid-cols-4 grid-rows-2 gap-8 items-end">
      <div class="flex flex-col w-full">
        <label for="Categoria" class="font-medium mb-2 teste">Categoria</label>

        <MultiSelect
          :options="marketStructureOptions.category"
          v-model="marketStructure.category"
          filter
          fluid
          placeholder="Selecione"
          disabled
          class="h-[38px] w-full"
        />
      </div>

      <div class="flex flex-col w-full">
        <label for="Categoria" class="font-medium mb-2 teste">Subcategoria</label>

        <MultiSelect
          :options="marketStructureOptions.subcategory"
          v-model="marketStructure.subcategory"
          filter
          fluid
          disabled
          placeholder="Selecione"
          class="h-[38px] w-full"
        />
      </div>

      <div class="flex flex-col w-full">
        <label for="Categoria" class="font-medium mb-2 teste">Seguimento</label>

        <MultiSelect
          :options="marketStructureOptions.segment"
          v-model="marketStructure.segment"
          filter
          fluid
          placeholder="Selecione"
          class="h-[38px] w-full"
          disabled
        />
      </div>

      <div class="flex flex-col w-full">
        <label for="Categoria" class="font-medium mb-2 teste">Sub-Seguimento</label>

        <MultiSelect
          :options="marketStructureOptions.subsegment"
          v-model="marketStructure.subsegment"
          filter
          fluid
          placeholder="Selecione"
          class="h-[38px] w-full"
          disabled
        />
      </div>

      <div class="flex flex-col w-full">
        <label for="Categoria" class="font-medium mb-2 teste">Tipo de Produto</label>

        <MultiSelect
          :options="marketStructureOptions.productType"
          v-model="marketStructure.productType"
          filter
          fluid
          placeholder="Selecione"
          class="h-[38px] w-full"
          disabled
        />
      </div>

      <div class="flex flex-col w-full">
        <label for="Período" class="font-medium mb-2 teste">Período</label>

        <Select
          :options="marketStructureOptions.period"
          v-model="marketStructure.period"
          optionLabel="label"
          optionValue="value"
          filter
          fluid
          placeholder="Selecione"
          class="h-[38px] w-full"
          disabled
        />
      </div>

      <div class="flex flex-col w-full">
        <label class="font-medium mb-2 teste" for="date">Data da Última Coleta</label>
        <DatePicker
          inputClass="!h-9 !rounded-lg"
          v-model="marketStructure.createdAt"
          disabled
          dateFormat="dd/mm/yy"
          showIcon
          iconDisplay="input"
        />
      </div>

      <Button
        class="h-9 !rounded-full w-full !text-neutral-600 font-medium disabled:bg-neutral-300 disabled:border-neutral-300 dark:disabled:bg-neutral-800 dark:disabled:border-neutral-800"
        disabled
        >Gerar</Button
      >
    </div>
  </div>
</template>
