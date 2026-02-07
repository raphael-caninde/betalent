<script lang="ts" setup>
import { computed } from 'vue'

import { darkenColor } from '@/core/infra/helpers/darken-color'

const { color } = defineProps<{
  color?: string
}>()

const darkerColor = computed(() => darkenColor(color, 25))
</script>

<template>
  <svg width="75" height="282" viewBox="0 0 75 282" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M45.6112 0.266113H2.82031V133.423H45.6112V0.266113Z"
      :fill="darkerColor || '#BE9500'"
    />
    <path d="M48.179 121.114H0.25V162.31H48.179V121.114Z" :fill="darkerColor || '#BE9500'" />
    <path d="M71.6581 95.9541H28.8672V252.322H71.6581V95.9541Z" :fill="color || '#E4BE35'" />
    <path d="M74.2258 239.919H26.2969V281.115H74.2258V239.919Z" :fill="color || '#E4BE35'" />
  </svg>
</template>
