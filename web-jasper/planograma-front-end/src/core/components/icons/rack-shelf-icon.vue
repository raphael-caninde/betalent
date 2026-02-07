<script setup lang="tsx">
const { color } = defineProps<{ color?: string; id?: string; dataContextmenuId?: string }>()
</script>

<template>
  <div
    class="h-3 bg-[#DA1416] rounded-sm cursor-ns-resize"
    :style="{ backgroundColor: color }"
    :id="id"
    :data-contextmenu-id="dataContextmenuId"
  />
</template>
