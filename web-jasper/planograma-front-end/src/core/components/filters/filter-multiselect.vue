<script setup lang="tsx">
import type { Ref } from 'vue'

interface FilterMultiSelect {
  title: string
  options?: { value: number | string; label: string }[] | string[]
  disabled?: boolean
  onChangeInput?: () => void
  placeholder: string
  optionLabel?: string
  optionValue?: string
  invalid?: boolean
  required?: boolean
  virtualScrollerOptions?: object
  isLoading?: boolean
  errorMessage?: string | Ref<string, string>
}

defineProps<FilterMultiSelect>()

const selectedOption = defineModel()
</script>

<template>
  <div class="flex flex-col mb-8 w-full store min-w-0">
    <label :for="title" class="font-medium mb-2 teste">{{ title }}</label>

    <MultiSelect
      :options="options"
      v-model="selectedOption"
      :optionLabel="optionLabel ?? 'label'"
      :optionValue="optionValue ?? 'value'"
      :disabled="disabled"
      @change="onChangeInput"
      filter
      :invalid="invalid"
      :loading="isLoading"
      :virtualScrollerOptions="virtualScrollerOptions"
      :placeholder="placeholder"
      class="!h-12 !rounded-xl items-center"
    >
      <template #emptyfilter>
        <slot />
      </template>
    </MultiSelect>

    <div v-if="required && !errorMessage" class="flex text-neutral-500 text-xs gap-1 mt-2 pl-4">
      <i class="pi pi-exclamation-circle !text-xs" />
      <p>Obrigatório</p>
    </div>

    <p class="text-xs mt-2 ml-2 text-red-500 font-bold">{{ errorMessage }}</p>
  </div>
</template>
