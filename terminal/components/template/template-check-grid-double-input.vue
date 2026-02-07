<script setup lang="ts">
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{
  items: {
    id: string
    label: string
    checked?: boolean
    manualEntry?: string
    labelValue?: string
  }[]
  modelValue?: Record<string, boolean | undefined>
  class?: HTMLAttributes['class']
  disabled?: boolean
}>()
const emit = defineEmits(['change', 'update:modelValue'])

function splitManualEntry(str?: string): { input1: string; input2: string } {
  if (!str) return { input1: '', input2: '' }
  const [input1 = '', input2 = ''] = str.split(' ')
  return { input1, input2 }
}

function joinManualEntry(input1: string, input2: string) {
  return `${input1} ${input2}`.trim()
}

function updateValue(id: string, checked: boolean, manualEntry?: string) {
  emit('change', { id, value: checked ? 'true' : 'false', manualEntry })
}
function updateManualEntry(id: string, input1: string, input2: string, checked?: boolean) {
  emit('change', { id, value: checked ? 'true' : 'false', manualEntry: joinManualEntry(input1, input2) })
}
</script>
<template>
  <div :class="cn('grid flex-1 grid-cols-1 items-center justify-between gap-1', props.class)">
    <div
      v-for="item in props.items"
      :key="item.id"
      class="flex items-center gap-1"
      :class="{ 'no-print': !item.checked }"
    >
      <UiCheckbox
        :id="item.id"
        class="bg-white"
        :model-value="item.checked"
        :disabled="props.disabled"
        @update:model-value="(val) => updateValue(item.id, val, item.manualEntry)"
      />
      <UiLabel :for="item.id" class="text-xs">{{ item.label }}</UiLabel>
      <TemplateInput
        v-model="splitManualEntry(item.manualEntry).input1"
        class="w-14 text-xs"
        :placeholder="item.labelValue"
        :disabled="props.disabled"
        @update:model-value="
          (val) => updateManualEntry(item.id, val, splitManualEntry(item.manualEntry).input2, item.checked)
        "
      />
      <TemplateInput
        v-model="splitManualEntry(item.manualEntry).input2"
        type="time"
        class="w-16 text-xs"
        :placeholder="item.labelValue"
        :disabled="props.disabled"
        @update:model-value="
          (val) => updateManualEntry(item.id, splitManualEntry(item.manualEntry).input1, val, item.checked)
        "
      />
    </div>
  </div>
</template>

<style scoped>
@media print {
  :deep(*) {
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }

  .no-print {
    display: none !important;
  }
}
</style>
