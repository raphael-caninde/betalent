<script setup lang="tsx">
import { storeToRefs } from 'pinia'

import { useCreateGondolaStore } from '../../../stores/create-gondola-store'

const { isScheduledAlert } = storeToRefs(useCreateGondolaStore())
</script>

<template>
  <Dialog
    class="!rounded-lg max-w-[480px]"
    v-model:visible="isScheduledAlert"
    header="Cancele o agendamento"
    modal
  >
    <div class="flex items-center gap-3 pb-10">
      <i class="pi pi-exclamation-circle !text-xl text-danger-500" />
      <p class="text-sm text-neutral-600 dark:text-neutral-400">
        Para continuar com a edição é necessário cancelar o agendamento.
      </p>
    </div>

    <template #footer>
      <Button
        class="!rounded-full !w-[107px] !h-10"
        label="Entendi"
        @click="isScheduledAlert = false"
      />
    </template>
  </Dialog>
</template>
