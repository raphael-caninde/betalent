<script setup lang="tsx">
interface SelectCustom {
  placeholder: string
  label: string
  disabled?: boolean
}

defineProps<SelectCustom>()

const options = defineModel<{ label: string; value: number | string }[]>('options')
const selectedOption = defineModel<number | string[] | undefined | null>('selectedOption')
</script>

<template>
  <div class="flex flex-col w-full">
    <label :for="label" class="font-medium mb-2 teste">{{ label }}</label>

    <Select
      :options="options"
      v-model="selectedOption"
      optionLabel="label"
      optionValue="value"
      filter
      fluid
      :placeholder="placeholder"
      class="h-[38px] w-full"
    />
  </div>
</template>
