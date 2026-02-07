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
      d="M62.5641 0.266113H19.7734V133.423H62.5641V0.266113Z"
      :fill="darkerColor || '#BE9500'"
    />
    <path d="M65.1324 121.114H17.2031V162.31H65.1324V121.114Z" :fill="darkerColor || '#BE9500'" />
    <path d="M45.3766 95.9541H2.58594V252.322H45.3766V95.9541Z" :fill="color || '#E4BE35'" />
    <path d="M47.9449 239.919H0.015625V281.115H47.9449V239.919Z" :fill="color || '#E4BE35'" />
  </svg>
</template>
