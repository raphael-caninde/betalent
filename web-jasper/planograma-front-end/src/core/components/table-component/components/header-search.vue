<script setup lang="tsx">
const search = defineModel<string>('search')
</script>

<template>
  <IconField class="flex items-center">
    <InputIcon class="pi pi-search" />
    <InputText
      v-model="search"
      :value="search"
      placeholder="Pesquisar"
      class="h-9 !rounded-lg dark:!border-neutral-600 w-full"
      id="searchInput"
    />
  </IconField>
</template>
