<script setup lang="tsx">
import SearchPlus from '../../icons/search-plus.vue'

interface TableEmptyData {
  text: string
}

defineProps<TableEmptyData>()
</script>

<template>
  <div class="flex items-center justify-center gap-2 py-8 h-[514px]">
    <SearchPlus class="fill-yellow-50" /> {{ text }}
  </div>
</template>
