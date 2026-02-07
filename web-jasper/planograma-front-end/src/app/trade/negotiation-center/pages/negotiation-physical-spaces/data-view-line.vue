<script setup lang="tsx">
interface DataViewLineProps {
  title: string | number
  text?: string | number
  lastItem?: boolean
}

defineProps<DataViewLineProps>()
</script>

<template>
  <div
    class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
    :class="[lastItem && 'border-none']"
  >
    <p class="font-medium content-center">{{ title }}</p>
    <div class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500">
      <slot />
      {{ text }}
    </div>
  </div>
</template>
