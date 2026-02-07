<script setup lang="tsx">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import FilterStock from '@/assets/images/filtering.svg'
import FilterIcon from '@/core/components/icons/filter-icon.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'

import type { ManagePlanogramFilters } from '../../model/models/manage-planograms'
import ManagePlanogramFilter from './components/manage-planogram-filter.vue'
import ManagePlanogramsTable from './components/manage-planograms-table.vue'

const isVisible = ref()
const route = useRoute()

const hasFilters = computed(() => {
  const queries = route.query
  const { companyId, storeIds } = useFormatQueries(queries) as ManagePlanogramFilters

  if (companyId !== undefined && storeIds !== undefined) {
    return true
  }
  return false
})
</script>

<template>
  <div class="over-x-hidden">
    <div class="flex justify-between mb-8 max-md:flex-col max-md:gap-8 over-x-hidden">
      <div>
        <p class="text-neutral-600">Gestão de Planogramas</p>
        <h1 class="text-neutral-600 dark:text-neutral-400 font-semibold text-[32px]">
          Gerenciar Planogramas
        </h1>
      </div>
      <span class="filter-button">
        <Button
          class="flex items-center text-neutral-600 dark:text-neutral-400 justify-between h-[48px] w-[259px] rounded-xl bg-neutral-50 dark:bg-neutral-950 px-4 max-md:w-full"
          unstyled
          @click="isVisible = true"
        >
          <p>Filtros</p>
          <FilterIcon class="w-[20px] h-[20px]" />
        </Button>
      </span>
    </div>
    <div v-if="!hasFilters" class="mt-6 sm:mt-12 p-4 sm:p-12">
      <div class="flex flex-col items-center">
        <div
          class="flex justify-center items-center w-24 h-24 sm:w-[100px] sm:h-[100px] border-2 border-dashed rounded-full mb-4 border-neutral-600 dark:border-neutral-600"
        >
          <img :src="FilterStock" alt="" class="w-14 h-full object-contain sm:w-[50px]" />
        </div>
        <h2 class="mt-2 text-neutral-400 text-base font-bold text-center">
          Realize um filtro para começar
        </h2>
        <p class="text-neutral-500 mt-1 text-center font-normal text-sm">
          Comece clicando em filtros e busque pela empresa desejada
        </p>
      </div>
    </div>

    <Transition name="filter">
      <ManagePlanogramFilter v-if="isVisible" v-model:is-visible="isVisible" />
    </Transition>

    <ManagePlanogramsTable v-if="hasFilters" />
  </div>
</template>
