<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { type Component, ref } from 'vue'

import { useGondolaVisualizationStore } from '../stores/gondola-store'
import FilterIcon from './icons/filter-icon.vue'

const isVisible = ref(false)

defineProps<TopSectionSelectionProps>()

interface TopSectionSelectionProps {
  title?: string
  subtitle?: string
  filter?: Component
  historyIsVisible?: boolean
}

const selectedOptions = defineModel<any>('selectedOptions')
const { isHistoryVisible } = storeToRefs(useGondolaVisualizationStore())
</script>

<template>
  <div class="flex justify-between mb-8 max-md:flex-col max-md:gap-8 over-x-hidden w-full">
    <div>
      <p class="text-neutral-600">{{ title }}</p>
      <h1 class="text-neutral-600 dark:text-neutral-400 font-semibold text-[32px]">
        {{ subtitle }}
      </h1>
    </div>

    <div class="flex gap-5 items-center">
      <div class="flex items-center history-button" v-if="historyIsVisible">
        <i class="pi pi-history !text-neutral-500" />

        <Button
          class="!text-neutral-500 history-button"
          link
          label="Histórico"
          @click="isHistoryVisible = true"
        ></Button>
      </div>

      <span class="filter-button" v-if="filter">
        <Button
          class="flex items-center text-neutral-600 dark:text-neutral-400 justify-between h-[48px] w-[259px] rounded-xl bg-neutral-50 dark:bg-neutral-950 px-4 max-md:w-full"
          unstyled
          @click="isVisible = true"
        >
          <p>Seleção</p>
          <FilterIcon class="w-[20px] h-[20px]" />
        </Button>
      </span>
    </div>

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
