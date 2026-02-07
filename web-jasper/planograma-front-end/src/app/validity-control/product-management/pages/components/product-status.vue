<script setup lang="ts">
defineProps<{
  status: string
}>()
</script>

<template>
  <div
    v-if="status === 'green'"
    class="bg-green-100 text-green-700 font-semibold w-[120px] h-8 flex items-center justify-center rounded-full"
  >
    Risco Baixo
  </div>

  <div
    v-else-if="status === 'yellow'"
    class="bg-yellow-100 text-yellow-800 font-semibold w-[120px] h-8 flex items-center justify-center rounded-full"
  >
    Risco Médio
  </div>

  <div
    v-else-if="status === 'orange'"
    class="bg-red-100 text-red-500 font-semibold w-[120px] h-8 flex items-center justify-center rounded-full"
  >
    Risco Alto
  </div>

  <div
    v-else-if="status === 'red'"
    class="bg-red-200 text-red-700 font-semibold w-[120px] h-8 flex items-center justify-center rounded-full"
  >
    Risco imediato
  </div>

  <div
    v-else-if="status === 'no_data'"
    class="border border-neutral-500 text-neutral-800 bg-gray-100 font-semibold w-[120px] h-8 flex items-center justify-center rounded-full"
  >
    Vencido
  </div>
</template>
