<script setup lang="tsx">
import { reactive, ref } from 'vue'

import type { NotificationSelectedOptions } from '@/app/planograms/notification/model/models/notification'
import FilterIcon from '@/core/components/icons/filter-icon.vue'

import NotificationFilter from './components/notification-filter.vue'
import NotificationTable from './components/notification-table.vue'

const selectedOptions = reactive<NotificationSelectedOptions>({
  tenantIds: [],
  storeIds: [],
  planogramIds: [],
  createdAt: '',
  type: ''
})

const isVisible = ref(false)
</script>

<template>
  <div class="over-x-hidden">
    <div class="flex justify-between mb-8 max-md:flex-col max-md:gap-8 over-x-hidden">
      <div>
        <h1 class="text-neutral-600 dark:text-neutral-400 font-semibold text-[32px]">
          Notificações Gerais
        </h1>
        <p class="text-neutral-600">Notificações</p>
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
      <Transition name="filter">
        <NotificationFilter
          v-if="isVisible"
          v-model:is-visible="isVisible"
          v-model:selected-options="selectedOptions"
        />
      </Transition>
    </div>

    <NotificationTable v-model:selectedFilterOptions="selectedOptions" />
  </div>
</template>
