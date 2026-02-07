<script setup lang="ts">
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{
  items: {
    id: string
    label: string
    checked?: boolean
    hasManualEntry?: boolean
    manualEntry?: string
    labelValue?: string
  }[]
  isConfirm?: boolean
  modelValue?: Record<string, boolean | undefined>
  class?: HTMLAttributes['class']
  disabled?: boolean
}>()
const emit = defineEmits(['change', 'update:modelValue'])

function updateValue(id: string, checked: boolean, manualEntry?: string) {
  emit('change', { id, value: checked ? 'true' : 'false', manualEntry })
}
function updateManualEntry(id: string, manualEntry: string, checked?: boolean) {
  emit('change', { id, value: checked ? 'true' : 'false', manualEntry })
}
</script>
<template>
  <div :class="cn('grid flex-1 grid-cols-2 items-center justify-between gap-1', props.class)">
    <div v-for="item in props.items" :key="item.id" :class="{ 'no-print': !item.checked }">
      <div class="flex items-center gap-2">
        <UiCheckbox
          class="bg-white"
          :model-value="item.checked"
          :disabled="props.disabled"
          @update:model-value="(val) => updateValue(item.id, val, item.manualEntry)"
        />
        <TemplateRowCellText>{{ item.label }}</TemplateRowCellText>
        <TemplateInput
          v-if="item.hasManualEntry"
          class="max-w-[100px] text-sm"
          :model-value="item.manualEntry"
          :disabled="props.disabled"
          @update:model-value="(val) => updateManualEntry(item.id, val, item.checked)"
        />
        <div v-if="props.isConfirm" class="flex items-center gap-2">
          <UiCheckbox
            class="bg-white"
            :model-value="item.checked === true"
            :disabled="props.disabled"
            @update:model-value="() => updateValue(item.id, true, item.manualEntry)"
          />
          <TemplateRowCellText> SIM </TemplateRowCellText>
          <UiCheckbox
            class="bg-white"
            :model-value="item.checked === false"
            :disabled="props.disabled"
            @update:model-value="() => updateValue(item.id, false, item.manualEntry)"
          />
          <TemplateRowCellText> NÃO </TemplateRowCellText>
        </div>
      </div>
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
