<script setup lang="tsx">
interface FullListProps {
  items?: string[]
  title: string
  itemTitle: string
}

const props = defineProps<FullListProps>()

const showFullList = defineModel<boolean>('showFullList')
</script>
<template>
  <Dialog v-model:visible="showFullList" modal class="!max-h-[95dvh]">
    <template #header>
      <p class="font-bold mx-auto">{{ title }}</p>
    </template>
    <ul class="grid grid-cols-1 md:grid-cols-2 gap-4 justify-self-center">
      <li
        v-for="(item, index) in props.items"
        :key="index"
        class="flex items-start mr-10 text-neutral-600 dark:text-neutral-400"
      >
        <span class="font-semibold mr-2 text-neutral-600">•</span>
        <span class="font-semibold">{{ props.itemTitle }}:</span>
        <span class="ml-2">{{ item }}</span>
      </li>
    </ul>
  </Dialog>
</template>
