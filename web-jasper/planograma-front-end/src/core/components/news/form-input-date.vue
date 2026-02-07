<script setup lang="tsx">
import type { InputTypeHTMLAttribute, Ref } from 'vue'

interface InputProps {
  label: string
  placeholder: string
  errorMessage?: string | Ref<string, string>
  invalid?: boolean
  type?: InputTypeHTMLAttribute
  disabled?: boolean
  minDate?: Date
}

defineProps<InputProps>()

const value = defineModel<Date | Date[] | null>()
</script>

<template>
  <div class="flex flex-col gap-2 mb-8">
    <label class="font-medium text-base" :for="label">{{ label }}</label>
    <DatePicker
      id="date"
      placeholder="Selecione a data e hora"
      v-model="value"
      :invalid="invalid"
      showIcon
      fluid
      iconDisplay="input"
      showTime
      hourFormat="24"
      size="large"
      class="!h-12"
      :min-date="minDate"
      dateFormat="dd/mm/yy"
    />
    <p class="text-xs mt-0 ml-2 text-red-500 font-bold">{{ errorMessage }}</p>
  </div>
</template>
