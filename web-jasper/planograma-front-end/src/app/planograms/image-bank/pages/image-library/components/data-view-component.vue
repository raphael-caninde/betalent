<script setup lang="tsx">
interface DataViewComponentProps {
  title: string
  isLast?: boolean
}

defineProps<DataViewComponentProps>()
</script>

<template>
  <div
    class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
    :class="[isLast && '!border-0']"
  >
    <p class="font-medium content-center">{{ title }}</p>
    <div><slot /></div>
  </div>
</template>
