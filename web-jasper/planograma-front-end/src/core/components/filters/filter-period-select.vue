<script setup lang="tsx">
const draftPeriod = defineModel<Array<Date | null>>('period')
</script>

<template>
  <div class="flex flex-col mb-8 w-full">
    <label for="store" class="font-medium mb-2">Período</label>

    <DatePicker
      v-model="draftPeriod"
      selectionMode="range"
      :manualInput="false"
      showIcon
      dateFormat="dd/mm/yy"
      fluid
      iconDisplay="input"
      placeholder="Selecione uma data"
      input-class="dark:placeholder:!text-neutral-50 placeholder:!text-neutral-950 !rounded-lg dark:!border-neutral-600"
      class="h-9"
      showButtonBar
    />
  </div>
</template>
