<script setup lang="ts">
import VerticalFreezerTop from '@/core/components/icons/vertical-freezer-top.vue'

interface Props {
  shelfColor?: string
}

defineProps<Props>()
</script>

<template>
  <div class="relative w-full z-10 -mb-[1px]">
    <VerticalFreezerTop class="block w-full" :shelf-color="shelfColor" />
  </div>
</template>
