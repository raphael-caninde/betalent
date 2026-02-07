<script setup lang="tsx">
const status = defineModel('status')
</script>

<template>
  <p
    class="text-warning-500 bg-warning-500 bg-opacity-20 rounded-full w-fit px-3 font-semibold"
    v-if="status === 'in_approval'"
  >
    Em Aprovação
  </p>
  <p
    class="text-success-500 bg-success-500 bg-opacity-20 rounded-full w-fit px-3 font-semibold"
    v-if="status === 'approved'"
  >
    Aprovado
  </p>
  <p
    class="text-orange-700 bg-orange-700 bg-opacity-20 rounded-full w-fit px-3 font-semibold"
    v-if="status === 'in_validation'"
  >
    Em Validação
  </p>
</template>
