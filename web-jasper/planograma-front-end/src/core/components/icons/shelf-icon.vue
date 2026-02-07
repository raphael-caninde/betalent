<script setup lang="tsx">
const { color } = defineProps<{ color?: string; id?: string; dataContextmenuId?: string }>()
</script>

<template>
  <div
    class="h-3 bg-[#2B3085] w-full rounded-sm cursor-ns-resize"
    :style="{ backgroundColor: color }"
    :id="id"
    :data-contextmenu-id="dataContextmenuId"
  />
</template>
