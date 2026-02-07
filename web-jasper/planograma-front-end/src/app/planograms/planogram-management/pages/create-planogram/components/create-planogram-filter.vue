<script lang="tsx" setup>
import { storeToRefs } from 'pinia'
import type { SelectFilterEvent } from 'primevue/select'
import { computed, onMounted, ref, toRaw, watch } from 'vue'
import { useRoute } from 'vue-router'

import AppFilterLayout2 from '@/core/components/app-filter-layout-2.vue'
import SelectCompany from '@/core/components/news/selects/components/select-company.vue'
import SelectStores from '@/core/components/news/selects/components/select-stores.vue'
import { SelectsHooksFactory } from '@/core/components/news/selects/selects-hooks'
import { planogramIcons } from '@/core/infra/helpers/icons-planogram'
import type { FilterTenant } from '@/core/infra/service/filters-service-tenant'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetFixtureTypes } from '@/core/model/hooks/use-get-fixture-types'
import useResetCreateGondolaStore from '@/core/model/hooks/use-reset-create-gondola-store'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

import CreatePlanogramSettingsModal from './create-planogram-settings-modal.vue'

const { planogramName, selectedOptions } = storeToRefs(useCreateGondolaStore())
const isVisible = defineModel<boolean>('isVisible')
const route = useRoute()
const queries = route.query

const initialFilter = {
  planogramId: undefined,
  storeId: undefined
}

onMounted(() => {
  const queriesFormatted = useFormatQueries(queries) as SelectedFilter

  selectedFilters.value = {
    planogramId: queriesFormatted.planogramId,
    storeId: queriesFormatted.storeId
  }

  selectedOptions.value.planogramId = queriesFormatted.planogramId
  selectedOptions.value.storeId = queriesFormatted.storeId
})

export interface SelectedFilter {
  companyId?: number
  planogramId?: number
  storeId?: number
  icon?: string
}

const selectedFilters = ref<SelectedFilter>({
  companyId: undefined,
  planogramId: undefined,
  storeId: undefined,
  icon: undefined
})
const { isWebjasper, isTenant } = useVerifyUserGroup()

const planogramParams = computed(() => {
  return {
    companyId: selectedFilters.value.companyId,
    storeIds: selectedFilters.value?.storeId ? [selectedFilters.value.storeId] : undefined,
    status: isTenant.value
      ? ['in_validation', 'pending', 'in_approval', 'rejected', 'approved', 'updated']
      : undefined
  }
})

const { data: fixtureTypesOptions } = useGetFixtureTypes()
const { useGetPlanograms } = SelectsHooksFactory()
const { data: planogramsOptions, isLoading } = useGetPlanograms(planogramParams)

const planogramsOptions2 = ref<FilterTenant[]>()
const createGondolaModal = ref(false)

const iconsOptions = planogramIcons

export interface CreatePlanogramSelectedFilter {
  companyId?: number
  planogramId?: number
  storeId?: number
}

onMounted(() => {
  const queriesFormatted = useFormatQueries(queries) as CreatePlanogramSelectedFilter

  selectedFilters.value = {
    companyId: queriesFormatted.companyId,
    planogramId: queriesFormatted.planogramId,
    storeId: queriesFormatted.storeId
  }
})

watch(planogramsOptions, () => {
  planogramsOptions2.value = toRaw(planogramsOptions.value)
})

const newPlanogram = ref({
  value: -1,
  label: ''
})

const choosePlanogramIcon = ref(false)

function handleFilter(event: SelectFilterEvent) {
  newPlanogram.value.label = event.value
}

function addNewPlanogram() {
  if (!planogramsOptions2.value) return
  const filterOptionsLength = (-planogramsOptions2.value?.length || 0) - 1
  planogramsOptions2.value.push({ ...newPlanogram.value, value: filterOptionsLength })
  selectedFilters.value.planogramId = filterOptionsLength
}

function clickApplyFilter() {
  const queriesFormatted = useFormatQueries(queries) as SelectedFilter

  if (
    selectedFilters.value.planogramId !== queriesFormatted.planogramId &&
    selectedFilters.value?.planogramId &&
    selectedFilters.value.planogramId > 0
  ) {
    useResetCreateGondolaStore()
  }

  if (!selectedFilters.value.planogramId || !selectedFilters.value.storeId) return
  if (selectedFilters.value?.planogramId && selectedFilters.value.planogramId > 0) return
  if (choosePlanogramIcon.value && !selectedFilters.value.icon) return
  createGondolaModal.value = true
}

watch(
  [selectedFilters],
  () => {
    if (!selectedFilters.value.planogramId || !planogramsOptions2.value) return

    const planogramOption = planogramsOptions2.value.find(({ value }) => {
      return value === selectedFilters.value.planogramId
    })

    planogramName.value = planogramOption!.label

    if (selectedFilters.value.planogramId < 0) {
      choosePlanogramIcon.value = true
      return
    }

    choosePlanogramIcon.value = false
  },
  { deep: true }
)

const closeFilterOnClick = computed(() => {
  if (!selectedFilters.value?.planogramId) return false

  return selectedFilters.value.planogramId > 0
})
</script>

<template>
  <AppFilterLayout2
    v-model:is-visible="isVisible"
    v-model:selected-filters="selectedFilters"
    :initial-filter="initialFilter"
    :clickApplyFilter="clickApplyFilter"
    :not-close-on-click="!closeFilterOnClick"
  >
    <SelectCompany v-model="selectedFilters.companyId" />

    <SelectStores
      v-model="selectedFilters.storeId"
      :company-id="selectedFilters.companyId"
      :disabled="!selectedFilters.companyId && isWebjasper"
    />

    <div class="flex flex-col mb-8 w-full">
      <label for="planogram" class="font-medium mb-2">Planograma</label>
      <Select
        :options="planogramsOptions2"
        v-model="selectedFilters.planogramId"
        optionLabel="label"
        optionValue="value"
        filter
        placeholder="Selecione um Planograma"
        @filter="(event) => handleFilter(event)"
        :loading="isLoading"
        :disabled="!selectedFilters.storeId"
      >
        <template #emptyfilter>
          <div class="p-3 not-close-modal">
            <Button
              label="Adicionar novo"
              severity="secondary"
              text
              size="small"
              icon="pi pi-plus-circle"
              @click="addNewPlanogram"
            />
          </div>
        </template>
      </Select>
    </div>

    <div class="flex flex-col mb-8 w-full" v-if="choosePlanogramIcon">
      <label for="planogram" class="font-medium mb-2">Selecione um ícone para o Planograma</label>
      <Select
        :options="iconsOptions"
        v-model="selectedFilters.icon"
        optionLabel="label"
        optionValue="label"
        filter
        placeholder="Busque um ícone"
      >
        <template #option="{ option }">
          <div class="flex gap-2 items-center justify-center h-10">
            <component :is="option.icon" class="!text-[26px] fill-neutral-50" />
            <p>{{ option.label }}</p>
          </div>
        </template>
      </Select>
    </div>

    <CreatePlanogramSettingsModal
      v-model:create-gondola-modal="createGondolaModal"
      v-model:is-visible="isVisible"
      :fixture-types-options="fixtureTypesOptions?.data"
      v-if="createGondolaModal"
    />
  </AppFilterLayout2>
</template>
