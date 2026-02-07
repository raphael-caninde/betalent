<script setup lang="tsx">
import { computed } from 'vue'

import GraphDown from '@/core/components/icons/graph-down.vue'
import GraphUp from '@/core/components/icons/graph-up.vue'

const props = defineProps<{
  title: string
  value?: number | string | undefined
  percentage?: string | undefined
}>()

const percentageColor = computed(() =>
  props?.percentage?.startsWith('-') ? 'bg-danger-300' : 'bg-green-500'
)

const changeIcon = computed(() =>
  props.percentage?.startsWith('-') ? 'pi pi-arrow-down' : 'pi pi-arrow-up'
)

const GraphComponent = computed(() => (props.percentage?.startsWith('-') ? GraphDown : GraphUp))
const showPercentage = computed(
  () => typeof props.percentage === 'string' && props.percentage.trim() !== ''
)
</script>

<template>
  <div
    class="flex w-full gap-2 min-w-[260px] min-h-[120px] shadow-sm rounded-lg p-4 bg-neutral-50 dark:bg-neutral-950"
  >
    <div class="w-full md:w-1/2 flex flex-col justify-between gap-4">
      <div class="text-neutral-600 font-medium text-sm">
        <span>{{ title }}</span>
      </div>

      <div class="flex items-center gap-3">
        <div
          v-if="showPercentage"
          :class="`flex items-center gap-1 text-xs text-neutral-50 rounded-lg px-2 py-1 ${percentageColor}`"
        >
          <span>{{ percentage }}</span>
          <i :class="`${changeIcon} !text-xs`"></i>
        </div>

        <div class="text-neutral-600 font-semibold text-2xl sm:text-3xl">
          <span>{{ value ?? '0' }}</span>
        </div>
      </div>
    </div>

    <div class="w-full flex items-center justify-center">
      <component :is="GraphComponent" class="w-fit h-20" />
    </div>
  </div>
</template>
