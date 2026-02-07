<script setup lang="ts">
import { watch } from 'vue'
import { computed, ref } from 'vue'

import ExclamationCircleIcon from '@/core/components/icons/exclamation-circle-icon.vue'

interface DeleteProps {
  companyName?: string
  isOpen: boolean
}

const { companyName, isOpen } = defineProps<DeleteProps>()

const emit = defineEmits(['close', 'confirm', 'update:isOpen'])

const confirmationText = ref('')
const isInvalid = ref(false)
const internalIsOpen = ref(isOpen)

const isConfirmed = computed(() => {
  return confirmationText.value === 'Excluir empresa'
})

const closeModal = () => {
  confirmationText.value = ''
  isInvalid.value = false
  emit('close')
}

const confirmDelete = () => {
  if (isConfirmed.value) {
    emit('confirm')
    closeModal()
  } else {
    isInvalid.value = true
  }
}

watch(
  () => isOpen,
  (newValue) => {
    internalIsOpen.value = newValue
  }
)

watch(internalIsOpen, (newValue) => {
  emit('update:isOpen', newValue)
})
</script>

<template>
  <Dialog
    v-model:visible="internalIsOpen"
    modal
    :header="`Tem certeza que deseja excluir a empresa ${companyName}?`"
    class="!rounded-lg max-sm:w-[90dvw]"
    @hide="closeModal"
  >
    <template #default>
      <div class="max-w-[560px] mx-auto">
        <div class="flex flex-col gap-11 flex-1">
          <div class="flex items-start gap-4">
            <ExclamationCircleIcon class="w-8 h-10 min-w-8 fill-danger-500" />
            <p class="text-sm text-neutral-950 dark:text-neutral-300">
              Ao excluir esta empresa, todas as lojas, usuários e dados desta empresa serão apagados
              e não terá como desfazer essa ação.
            </p>
          </div>

          <div class="flex flex-col gap-4">
            <p class="text-sm text-neutral-950 dark:text-neutral-300">
              Escreva "Excluir empresa" e confirme
            </p>
            <InputText
              v-model="confirmationText"
              placeholder="Excluir empresa"
              class="w-full"
              :class="{ 'border-red-500': isInvalid }"
            />
            <div v-if="isInvalid" class="text-red-500 text-sm">
              O texto digitado não corresponde ao esperado.
            </div>
          </div>
        </div>

        <div class="flex justify-end gap-4 mt-8">
          <Button
            unstyled
            class="flex items-center justify-center w-[215px] h-[40px] rounded-[32px] gap-2 px-3 py-4 border border-neutral-400 dark:border-neutral-600 bg-neutral-100 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-600"
            @click="closeModal"
          >
            Cancelar
          </Button>
          <Button
            unstyled
            class="flex items-center justify-center w-[215px] h-[40px] rounded-[32px] gap-2 px-3 py-4 text-white transition-colors"
            :class="{
              'bg-red-500 hover:bg-red-600': isConfirmed,
              'bg-red-300 opacity-50 cursor-not-allowed': !isConfirmed
            }"
            :disabled="!isConfirmed"
            @click="confirmDelete"
          >
            Excluir
          </Button>
        </div>
      </div>
    </template>
  </Dialog>
</template>
