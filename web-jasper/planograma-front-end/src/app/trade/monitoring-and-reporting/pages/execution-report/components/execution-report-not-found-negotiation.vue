<script setup lang="tsx">
import { useRouter } from 'vue-router'

const notFoundNegotiationModal = defineModel<boolean>('notFoundNegotiationModal')

const router = useRouter()

function resetQueries() {
  router.push({ query: { undefined } })
}
</script>

<template>
  <Dialog
    v-model:visible="notFoundNegotiationModal"
    @hide="resetQueries"
    modal
    class="!max-h-[95dvh]"
  >
    <template #header>
      <p class="font-medium">Atenção, filtro não encontrado</p>
    </template>

    <div class="flex max-w-[480px] gap-3">
      <i class="pi pi-exclamation-circle !text-xl text-red-500" />
      <p>
        Não foi encontrado negociações com este filtro no momento. Refaça o filtro ou tente mais
        tarde
      </p>
    </div>

    <div class="flex">
      <Button
        @click="notFoundNegotiationModal = false"
        class="!bg-red-500 !border-none !h-10 !w-[110px] !mt-16 ml-auto"
        label="Entendi"
        rounded
      />
    </div>
  </Dialog>
</template>
