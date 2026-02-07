<script setup lang="ts">
defineProps<{
  items: { id: string; label: string; value?: 'yes' | 'no' | 'na'; hasManualEntry?: boolean; manualEntry?: string }[]
  modelValue?: Record<string, { value?: 'yes' | 'no' | 'na'; manualEntry?: string }>
  disabled?: boolean
}>()
const emit = defineEmits(['change', 'update:modelValue'])

function updateValue(id: string, currentValue: 'yes' | 'no' | 'na' | undefined, newValue: 'yes' | 'no' | 'na') {
  const finalValue = currentValue === newValue ? undefined : newValue
  emit('change', { id, value: finalValue })
}

function updateManualEntry(id: string, manualEntry: string, value?: 'yes' | 'no' | 'na') {
  emit('change', { id, value, manualEntry })
}
</script>
<template>
  <table>
    <thead>
      <tr>
        <th></th>
        <th><span>Sim</span></th>
        <th><span>Não</span></th>
        <th><span>N/A</span></th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="item in items" :key="item.id" class="table-row">
        <td>
          <div class="flex gap-2">
            <span v-if="!item.hasManualEntry">{{ item.label }}</span>
            <label v-else :for="`text-area-${item.id}`" class="whitespace-nowrap">{{ item.label }}</label>
            <TemplateInput
              v-if="item.hasManualEntry"
              :id="`text-area-${item.id}`"
              :model-value="item.manualEntry"
              :disabled="disabled"
              @update:model-value="(val) => updateManualEntry(item.id, val, item.value)"
            />
          </div>
        </td>
        <td align="center">
          <UiRadioGroup
            :model-value="item.value"
            :disabled="disabled"
            as="div"
            @update:model-value="() => updateValue(item.id, item.value, 'yes')"
          >
            <UiRadioGroupItem :disabled="disabled" value="yes" />
          </UiRadioGroup>
        </td>
        <td align="center">
          <UiRadioGroup
            :model-value="item.value"
            :disabled="disabled"
            as="div"
            @update:model-value="() => updateValue(item.id, item.value, 'no')"
          >
            <UiRadioGroupItem :disabled="disabled" value="no" />
          </UiRadioGroup>
        </td>
        <td align="center">
          <UiRadioGroup
            :model-value="item.value"
            :disabled="disabled"
            as="div"
            @update:model-value="() => updateValue(item.id, item.value, 'na')"
          >
            <UiRadioGroupItem :disabled="disabled" value="na" />
          </UiRadioGroup>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
@reference "tailwindcss";

[data-slot='radio-group-item'] {
  @apply h-4 w-4 border-black;
}

td,
th {
  @apply border border-black p-1 text-xs text-[10px];
}

th span,
td span,
th label,
td label {
  @apply text-current;
}

th {
  @apply font-medium uppercase;
}
</style>
