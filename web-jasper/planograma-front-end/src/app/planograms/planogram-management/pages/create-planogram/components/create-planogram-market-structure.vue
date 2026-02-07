<!-- eslint-disable no-fallthrough -->
<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { onMounted, ref } from 'vue'

import FilterSelect from '@/core/components/filters/filter-select.vue'
import ChevronUpIcon from '@/core/components/icons/chevron-up-icon.vue'
import { useCreatePlanogramActions } from '@/core/components/news/create-or-edit-planogram/create-planogram-actions'
import SelectCategories from '@/core/components/news/selects/components/select-categories.vue'
import SelectSegments from '@/core/components/news/selects/components/select-segments.vue'
import SelectSubCategories from '@/core/components/news/selects/components/select-sub-categories.vue'
import SelectSubSegments from '@/core/components/news/selects/components/select-sub-segments.vue'
import SelectTypeOfProduct from '@/core/components/news/selects/components/select-type-of-product.vue'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

const marketAlert = ref(false)

const { usePutGeneratedPlanogram } = useCreatePlanogramActions()

const { marketStructure, selectedOptions, marketStructureOptions, marketIsGenerated, isLoading } =
  storeToRefs(useCreateGondolaStore())

onMounted(() => {
  document.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('.workspace') && !marketIsGenerated.value) {
      marketAlert.value = true
    }
  })
})
// eslint-disable-next-line @typescript-eslint/no-unused-vars
function handleClearInput(value: string) {
  switch (value) {
    case 'categories':
      marketStructure.value.subcategory = []
    case 'subCategories':
      marketStructure.value.segment = []
    case 'segments':
      marketStructure.value.subsegment = []
    case 'subSegments':
      marketStructure.value.productType = []
  }
}

const { putGeneratedPlanogram } = usePutGeneratedPlanogram()

async function handleGeneratePlanogram() {
  putGeneratedPlanogram()
  marketIsGenerated.value = true
}

const isExpanded = ref(false)
</script>

<template>
  <div
    class="bg-neutral-50 dark:bg-neutral-950 w-full h-fit p-4 rounded-xl overflow-hidden relative transition-all duration-1000 ease-in-out"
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

    <div class="grid grid-cols-2 lg:grid-cols-4 grid-rows-2 gap-8 items-end">
      <SelectCategories
        v-model="marketStructure.category"
        v-model:company-id="selectedOptions.companyId"
        is-multiselect
        :onChange="
          () => {
            handleClearInput('categories')
          }
        "
      />

      <SelectSubCategories
        v-model="marketStructure.subcategory"
        v-model:categories="marketStructure.category"
        v-model:company-id="selectedOptions.companyId"
        is-multiselect
        :onChange="
          () => {
            handleClearInput('subCategories')
          }
        "
      />

      <SelectSegments
        v-model="marketStructure.segment"
        :options="{
          categories: marketStructure.category,
          subcategories: marketStructure.subcategory
        }"
        v-model:company-id="selectedOptions.companyId"
        is-multiselect
        :onChange="
          () => {
            handleClearInput('segments')
          }
        "
      />

      <SelectSubSegments
        v-model="marketStructure.subsegment"
        :options="{
          categories: marketStructure.category,
          subcategories: marketStructure.subcategory,
          segments: marketStructure.segment
        }"
        v-model:company-id="selectedOptions.companyId"
        is-multiselect
        :onChange="
          () => {
            handleClearInput('subSegments')
          }
        "
      />

      <SelectTypeOfProduct
        v-model="marketStructure.productType"
        :options="{
          categories: marketStructure.category,
          subcategories: marketStructure.subcategory,
          segments: marketStructure.segment,
          subsegments: marketStructure.subsegment
        }"
        v-model:company-id="selectedOptions.companyId"
        is-multiselect
      />

      <FilterSelect
        title="Periodo"
        placeholder="Selecione um período"
        :options="marketStructureOptions.period"
        v-model="marketStructure.period"
      />

      <div class="flex flex-col w-full mb-8">
        <label class="font-medium mb-2 teste" for="date">Data da Última Coleta</label>
        <DatePicker
          inputClass="!h-12 !rounded-xl items-center dark:!bg-neutral-700 !border-none"
          v-model="marketStructure.createdAt"
          disabled
          dateFormat="dd/mm/yy"
          showIcon
          iconDisplay="input"
        />
      </div>

      <Button
        @click="handleGeneratePlanogram"
        class="h-12 !rounded-full w-full !text-neutral-50 mb-8"
        :loading="isLoading"
        :disabled="marketStructure.productType?.length === 0 || isLoading"
        label="Gerar"
      />
      >
    </div>

    <Dialog
      class="!rounded-lg max-w-[480px]"
      v-model:visible="marketAlert"
      header="Realize o Filtro Mercadológico"
      footer="asd"
    >
      <div class="flex items-center gap-3 pb-10">
        <i class="pi pi-exclamation-circle !text-xl text-danger-500" />
        <p class="text-sm text-neutral-600 dark:text-neutral-400">
          Para continuar é necessário preencher e gerar Filtro da Estrutura Mercadológica.
        </p>
      </div>

      <template #footer>
        <Button
          class="!rounded-full !w-[107px] !h-10"
          label="Entendi"
          @click="marketAlert = false"
        />
      </template>
    </Dialog>
  </div>
</template>
