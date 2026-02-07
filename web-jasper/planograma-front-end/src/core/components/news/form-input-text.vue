<script setup lang="tsx">
import type { InputTypeHTMLAttribute, Ref } from 'vue'

interface InputProps {
  label: string
  placeholder: string
  errorMessage?: string | Ref<string, string>
  invalid?: boolean
  type?: InputTypeHTMLAttribute
  disabled?: boolean
}

defineProps<InputProps>()

const value = defineModel<string>()
</script>

<template>
  <div class="flex flex-col gap-2 mb-8">
    <label class="font-medium text-base" :for="label">{{ label }}</label>
    <InputText
      :type="type"
      :id="label"
      class="h-12 w-full"
      :placeholder="placeholder"
      v-model:model-value="value"
      :disabled="disabled"
      :invalid="invalid"
    />
    <p class="text-xs mt-0 ml-2 text-red-500 font-bold">{{ errorMessage }}</p>
  </div>
</template>
