<script setup lang="tsx">
const selectedDate = defineModel<null | Date>('selectedDate')
</script>

<template>
  <DatePicker
    v-model="selectedDate"
    selectionMode="range"
    :manualInput="false"
    showIcon
    fluid
    iconDisplay="input"
    placeholder="Selecione por data"
    input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600  2lg:max-w-[238px] 2lg:min-w-[238px]"
    class="h-9"
    showButtonBar
  />
</template>
