<script setup lang="tsx">
defineProps({
  item: Object
})
</script>

<template>
  <component
    v-if="item?.iconComponent"
    :is="item.iconComponent"
    class="w-5 h-5 fill-neutral-950 dark:fill-neutral-50"
  />
  <span v-else :class="item?.icon" class="!text-[20px]" />
  <p class="font-medium text-base">{{ item?.label }}</p>
</template>
