<script setup lang="tsx">
const status = defineModel()
</script>

<template>
  <p
    class="text-danger-400 bg-danger-500 bg-opacity-20 rounded-full text-center py-1 font-semibold w-[140px]"
    v-if="status === 'rejected'"
  >
    RECUSADO
  </p>
  <p
    class="text-warning-600 bg-warning-500 bg-opacity-20 rounded-full text-center py-1 font-semibold w-[140px]"
    v-if="status === 'in_approval'"
  >
    EM APROVAÇÃO
  </p>
  <p
    class="text-success-500 bg-success-500 bg-opacity-20 rounded-full text-center py-1 font-semibold w-[140px]"
    v-if="status === 'approved'"
  >
    APROVADO
  </p>
  <p
    class="text-success-500 bg-success-500 bg-opacity-20 rounded-full text-center py-1 font-semibold w-[140px]"
    v-if="status === 'executed'"
  >
    EXECUTADO
  </p>
  <p
    class="text-orange-700 bg-orange-700 bg-opacity-20 rounded-full text-center py-1 font-semibold w-[140px]"
    v-if="status === 'in_validation'"
  >
    EM VALIDAÇÃO
  </p>
  <p
    class="text-primary-500 bg-primary-600 bg-opacity-200 bg-opacity-20 rounded-full text-center py-1 font-semibold w-[140px]"
    v-if="status === 'pending'"
  >
    PENDENTE
  </p>
  <p
    class="text-neutral-700 bg-neutral-700 bg-opacity-200 bg-opacity-20 rounded-full text-center py-1 font-semibold w-[140px]"
    v-if="status === 'updated'"
  >
    ATUALIZADO
  </p>
</template>
