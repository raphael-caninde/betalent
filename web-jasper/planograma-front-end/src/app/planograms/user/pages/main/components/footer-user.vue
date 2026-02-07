<script setup lang="tsx">
const isEditing = defineModel<boolean>('isEditing')

const emit = defineEmits(['start-editing', 'cancel-editing', 'save-changes'])

const startEditing = () => {
  emit('start-editing')
}

const cancelEditing = () => {
  emit('cancel-editing')
}

const saveChanges = () => {
  emit('save-changes')
}
</script>

<template>
  <footer
    class="fixed bottom-0 left-0 w-full p-4 border-t border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 flex justify-end gap-4"
  >
    <Button
      v-if="!isEditing"
      unstyled
      class="flex justify-center items-center w-56 h-12 scale-[0.99] rounded-[32px] pt-4 pr-3 pb-4 pl-3 bg-primary-500 text-neutral-50 dark:text-black hover:bg-primary-700"
      @click="startEditing"
    >
      <div class="flex items-center gap-2">
        <span>Editar</span>
      </div>
    </Button>
    <template v-else>
      <Button
        unstyled
        class="flex justify-center items-center w-56 h-12 scale-[0.99] rounded-[32px] pt-4 pr-3 pb-4 pl-3 bg-neutral-50 text-neutral-500 hover:bg-neutral-400 dark:bg-neutral-950 border border-neutral-500 dark:border-neutral-700"
        @click="cancelEditing"
      >
        Cancelar
      </Button>
      <Button
        unstyled
        class="flex justify-center items-center w-56 h-12 scale-[0.99] rounded-[32px] pt-4 pr-3 pb-4 pl-3 bg-primary-500 text-neutral-50 dark:text-black hover:bg-primary-700"
        @click="saveChanges"
      >
        Salvar
      </Button>
    </template>
  </footer>
</template>
