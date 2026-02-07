<script setup lang="tsx">
import { computed } from 'vue'

interface Progress {
  name: string
  percentage: number
  color: string
}

const { name, percentage, color } = defineProps<Progress>()

const value = computed(() => [{ value: percentage, color: color, label: '', icon: '' }])
</script>

<template>
  <div class="flex items-center">
    <span class="w-[80px] mr-2">{{ name }}:</span>
    <MeterGroup :value="value" label-orientation="vertical" label-position="end">
      <template #label="items">
        <div>{{ items.value[0].value }}%</div>
      </template>
    </MeterGroup>
  </div>
</template>

<style lang="css">
.p-metergroup-meters {
  height: 16px !important;
  border-radius: 2px !important;
}

.p-metergroup-horizontal {
  flex-direction: row !important;
  align-items: center;
}

.p-metergroup-horizontal .p-metergroup-meters {
  width: 50px;
}

.p-metergroup-horizontal .p-metergroup-meter:last-of-type {
  border-radius: 2px !important;
}
</style>
