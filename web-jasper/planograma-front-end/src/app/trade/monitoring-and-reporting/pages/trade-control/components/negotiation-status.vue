<script setup lang="ts">
defineProps<{
  status: string
}>()
</script>

<template>
  <div
    class="bg-primary-500 bg-opacity-20 font-semibold text-primary-500 w-[160px] flex items-center justify-center h-8 rounded-full"
    v-if="status === 'rejected'"
  >
    RECUSADO
  </div>
  <div
    class="bg-primary-500 bg-opacity-20 font-semibold text-primary-500 w-[160px] flex items-center justify-center h-8 rounded-full"
    v-if="status === 'pending' || status === 'not_executed'"
  >
    PENDENTE
  </div>

  <div
    class="bg-success-500 bg-opacity-20 font-semibold text-success-500 w-[160px] flex items-center justify-center h-8 rounded-full"
    v-if="status === 'executed'"
  >
    EXECUTADO
  </div>
  <div
    class="bg-success-500 bg-opacity-20 font-semibold text-success-500 w-[160px] flex items-center justify-center h-8 rounded-full"
    v-if="status === 'validated'"
  >
    VALIDADO
  </div>
</template>
