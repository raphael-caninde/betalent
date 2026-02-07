<script setup lang="tsx">
const visible = defineModel<boolean>()

defineProps<{
  message: string
  header: string
}>()
</script>

<template>
  <Dialog v-model:visible="visible" modal class="w-[532px]">
    <template #header
      ><p class="text-xl font-bold">{{ header }}</p></template
    >

    <div class="flex items-center gap-3 mb-10">
      <i class="pi pi-exclamation-circle !text-xl text-danger-500" />
      <p>{{ message }}</p>
    </div>

    <div class="flex w-full justify-end gap-4">
      <slot />
    </div>
  </Dialog>
</template>
