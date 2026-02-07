<script setup>
const props = defineProps({
  icon: {
    type: [Object, null],
    default: null
  },
  customSvg: {
    type: String,
    default: ''
  }
});
</script>

<template>
  <div class="bg-indigo-200 dark:bg-indigo-400 rounded-xl p-1 text-indigo-700 dark:text-indigo-800">
    <!-- Se tiver SVG personalizado, usa v-html para renderizar -->
    <div v-if="customSvg" v-html="customSvg"></div>
    <!-- Caso contrário, usa o componente de ícone -->
    <component v-else-if="icon" :is="icon" class="h-10 w-10" />
  </div>
</template>
