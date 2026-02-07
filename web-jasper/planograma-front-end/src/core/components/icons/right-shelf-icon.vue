<script lang="ts" setup>
const { color } = defineProps<{ color?: string; id?: string; dataContextmenuId?: string }>()
</script>

<template>
  <div>
    <div
      class="h-3 bg-[#2B3085] w-full z-30 rounded-sm cursor-n-resize"
      :style="{ backgroundColor: color }"
      :id="id"
      :data-contextmenu-id="dataContextmenuId"
    />
  </div>
</template>
