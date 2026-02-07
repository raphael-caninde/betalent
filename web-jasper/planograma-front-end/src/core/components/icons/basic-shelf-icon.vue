<script lang="ts" setup>
const { color } = defineProps<{ color?: string }>()
</script>

<template>
  <div>
    <div class="h-3 bg-[#2B3085] w-full z-30 rounded-sm" :style="{ backgroundColor: color }" />
  </div>
</template>
