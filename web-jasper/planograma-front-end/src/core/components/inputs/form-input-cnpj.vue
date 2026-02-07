<script setup lang="tsx">
import type { Ref } from 'vue'

interface InputProps {
  label: string
  placeholder: string
  invalid?: boolean
  errorMessage?: string | Ref<string, string>
}

defineProps<InputProps>()

const value = defineModel<string>()
</script>

<template>
  <div class="flex flex-col gap-2 mb-8">
    <label class="" for="cnpj">{{ label }}</label>
    <InputMask
      class="h-10 w-full"
      :invalid="invalid"
      :placeholder="placeholder"
      v-model:model-value="value"
      mask="99.999.999/9999-99"
    />
    <p class="text-xs ml-2 text-red-500 font-bold">{{ errorMessage }}</p>
  </div>
</template>
