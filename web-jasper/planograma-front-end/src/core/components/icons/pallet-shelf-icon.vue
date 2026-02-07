<script setup lang="tsx">
import { computed } from 'vue'

const { color, moduleLength, moduleIndex, isMiddle } = defineProps<{
  color?: string
  id?: string
  dataContextmenuId?: string
  moduleLength?: number
  moduleIndex?: number
  isMiddle?: boolean
}>()
const showLeft = computed(() => moduleLength! <= 1 || moduleIndex === 0)
console.log(isMiddle)
</script>

<template>
  <div
    class="h-4 bg-[#F4A100] w-full cursor-ns-resize"
    :style="{ backgroundColor: color }"
    :id="id"
    :data-contextmenu-id="dataContextmenuId"
  >
    <template v-if="showLeft">
      <div class="w-5 h-2 absolute top-4 left-0" :style="{ backgroundColor: color ?? '#F4A100' }" />
      <div
        class="w-5 h-2 absolute bottom-4 left-0"
        :style="{ backgroundColor: color ?? '#F4A100' }"
      />
    </template>

    <div
      class="h-2 absolute top-4 right-0"
      :style="{ backgroundColor: color ?? '#F4A100' }"
      :class="{
        'w-4 right-[1px]': isMiddle,
        'w-5': !isMiddle
      }"
    />
    <div
      class="h-2 absolute bottom-4 right-0"
      :style="{ backgroundColor: color ?? '#F4A100' }"
      :class="{
        'w-4 right-[1px]': isMiddle,
        'w-5': !isMiddle
      }"
    />
  </div>
</template>
