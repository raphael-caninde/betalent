<script setup lang="tsx">
import { type Component, ref } from 'vue'

import FilterIcon from './icons/filter-icon.vue'

const isVisible = ref(false)

defineProps<TopSectionProps>()

interface TopSectionProps {
  title?: string
  subtitle?: string
  filter?: Component
}

const selectedOptions = defineModel<any>('selectedOptions')
</script>

<template>
  <div class="flex justify-between mb-8 max-md:flex-col max-md:gap-8 over-x-hidden w-full">
    <div>
      <p class="text-neutral-600">{{ title }}</p>
      <h1 class="text-neutral-600 dark:text-neutral-400 font-semibold text-[32px]">
        {{ subtitle }}
      </h1>
    </div>

    <span class="filter-button" v-if="filter">
      <Button
        class="flex items-center text-neutral-600 dark:text-neutral-400 justify-between h-[48px] w-[259px] rounded-xl bg-neutral-50 dark:bg-neutral-950 px-4 max-md:w-full"
        unstyled
        @click="isVisible = true"
      >
        <p>Filtros</p>
        <FilterIcon class="w-[20px] h-[20px]" />
      </Button>
    </span>

    <Transition name="filter" v-if="filter">
      <component
        :is="filter"
        v-if="isVisible"
        v-model:is-visible="isVisible"
        v-model:selected-options="selectedOptions"
      />
    </Transition>
  </div>
</template>
