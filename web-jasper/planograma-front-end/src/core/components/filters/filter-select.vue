<script setup lang="tsx">
import type { Ref } from 'vue'

interface FilterMultiSelect {
  title: string
  options?: { value: number | string | string[]; label: string }[] | string[]
  disabled?: boolean
  isLoading?: boolean
  invalid?: boolean
  placeholder: string
  optionLabel?: string
  optionValue?: string
  required?: boolean
  errorMessage?: string | Ref<string, string>
  onChange?: () => void
  filter?: () => void
}

defineProps<FilterMultiSelect>()

const selectedOption = defineModel()
</script>

<template>
  <div class="flex flex-col mb-8 w-full store min-w-0">
    <label :for="title" class="font-medium mb-2 teste text-nowrap">{{ title }}</label>

    <Select
      :options="options"
      v-model="selectedOption"
      :optionLabel="optionLabel ?? 'label'"
      :optionValue="optionValue ?? 'value'"
      :disabled="disabled"
      :loading="isLoading"
      :invalid="invalid"
      filter
      @filter="filter"
      :placeholder="placeholder"
      class="!h-12 !rounded-xl items-center"
      @change="onChange"
    >
      <template #emptyfilter>
        <slot />
      </template>
    </Select>

    <div v-if="required && !errorMessage" class="flex text-neutral-500 text-xs gap-1 mt-2 pl-4">
      <i class="pi pi-exclamation-circle !text-xs" />
      <p>Obrigatório</p>
    </div>

    <p class="text-xs mt-2 ml-2 text-red-500 font-bold">{{ errorMessage }}</p>
  </div>
</template>
