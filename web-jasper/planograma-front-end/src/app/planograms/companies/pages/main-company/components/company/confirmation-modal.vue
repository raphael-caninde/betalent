<script setup lang="ts">
defineProps({
  isOpen: {
    type: Boolean,
    required: true
  }
})

const emit = defineEmits(['close', 'confirm'])

const handleConfirm = () => {
  emit('confirm')
  emit('close')
}
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
    <div class="bg-white dark:bg-neutral-800 p-6 rounded-lg w-96">
      <h2 class="text-lg font-semibold mb-4 dark:text-neutral-50">
        Deseja desativar esta bandeira?
      </h2>
      <p class="mb-4 dark:text-neutral-300">Deseja realmente desativar esta bandeira?</p>
      <div class="flex justify-end gap-4">
        <Button
          unstyled
          class="px-4 py-2 bg-neutral-100 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-200 rounded-lg hover:bg-neutral-200 dark:hover:bg-neutral-600"
          @click="$emit('close')"
        >
          Cancelar
        </Button>
        <Button
          unstyled
          class="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
          @click="handleConfirm"
        >
          Desativar
        </Button>
      </div>
    </div>
  </div>
</template>
