<script setup>
import StatsIcon from './StatsIcon.vue';

defineProps({
  title: {
    type: String,
    required: true
  },
  value: {
    type: Number,
    required: true
  },
  icon: {
    type: Object,
    required: true
  },
  customSvg: {
    type: String,
    default: ''
  }
});
</script>

<template>
<div class="stats-card bg-white dark:bg-dark-eval-1 dark:bg-dark-eval-1 border-1 border-gray-500 shadow-sm rounded-2xl p-5 transition duration-300">
    <div class="flex items-center gap-4">
        <StatsIcon :icon="icon" :custom-svg="customSvg"/>
        <div class="text-md">
            <h3 class="text-gray-700 font-semibold dark:text-white">{{ value }}</h3>
            <p class="text-gray-500 dark:text-gray-400">{{ title }}</p>
        </div>
    </div>
</div>
</template>
