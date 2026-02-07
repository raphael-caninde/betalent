<script setup lang="ts">
defineProps<{
  checked: boolean
  label: string
  inputs: {
    placeholder?: string
    value?: string
    width?: string
  }[]
  staticTexts: string[]
}>()
</script>

<template>
  <div class="flex items-center gap-2 py-1">
    <UiCheckbox :checked="checked" />
    <TemplateRowCellText>{{ label }}</TemplateRowCellText>
  </div>
  <div class="flex items-center gap-1 py-1">
    <template v-for="(input, idx) in inputs" :key="idx">
      <TemplateInput
        :placeholder="input.placeholder"
        :model-value="input.value"
        :style="{ maxWidth: input.width || '60px' }"
        class="mx-0 text-sm"
      />
      <span v-if="staticTexts[idx]" class="text-xs text-nowrap text-gray-700">{{ staticTexts[idx] }}</span>
    </template>
  </div>
</template>
