<script setup lang="ts">
defineProps({
  isOpen: {
    type: Boolean,
    required: true
  },
  flagName: {
    type: String,
    required: true
  }
})

const emit = defineEmits(['close', 'confirm'])

const closeModal = () => {
  emit('close')
}

const confirmDelete = () => {
  emit('confirm')
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
    <div
      class="bg-white dark:bg-neutral-800 rounded-lg w-[526px] h-[250px] p-8 flex flex-col gap-11"
    >
      <div class="flex justify-between items-center">
        <h2 class="text-lg font-semibold dark:text-neutral-50">Confirmação de Exclusão</h2>
        <i
          class="pi pi-times text-xl text-neutral-500 dark:text-neutral-300 cursor-pointer hover:text-neutral-700 dark:hover:text-neutral-100"
          @click="closeModal"
        ></i>
      </div>

      <div class="flex flex-col gap-11 flex-1">
        <div class="flex items-start gap-4">
          <i class="pi pi-exclamation-circle text-xl text-danger-500"></i>
          <p class="text-sm text-neutral-950 dark:text-neutral-300">
            Você tem certeza que deseja excluir a bandeira "{{ flagName }}"?
          </p>
        </div>
      </div>

      <div class="flex justify-end gap-4">
        <Button
          unstyled
          class="flex items-center justify-center w-[215px] h-[40px] rounded-[32px] gap-2 px-3 py-4 border border-neutral-400 dark:border-neutral-600 bg-neutral-100 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-600"
          @click="closeModal"
        >
          Cancelar
        </Button>
        <Button
          unstyled
          class="flex items-center justify-center w-[215px] h-[40px] rounded-[32px] gap-2 px-3 py-4 text-white transition-colors bg-red-500 hover:bg-red-600"
          @click="confirmDelete"
        >
          Excluir
        </Button>
      </div>
    </div>
  </div>
</template>
