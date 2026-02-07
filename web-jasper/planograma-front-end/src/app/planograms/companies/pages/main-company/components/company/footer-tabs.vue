<script setup lang="ts">
import { ref } from 'vue'

import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import { useDeleteCompany } from '../../../../model/hooks/use-delete-company'
import DeleteConfirmation from './delete-confirmation.vue'

interface FooterTabProps {
  companyId?: number
  companyName?: string
}

const { isWebjasper } = useVerifyUserGroup()

const { companyId, companyName } = defineProps<FooterTabProps>()
const isEditing = defineModel<boolean>('isEditing')

const { mutateAsync: deleteCompany } = useDeleteCompany()

const isDeleteModalOpen = ref(false)

const openDeleteModal = () => {
  isDeleteModalOpen.value = true
}

const closeDeleteModal = () => {
  isDeleteModalOpen.value = false
}

const handleDelete = () => {
  if (companyId) {
    deleteCompany({ companyId: companyId, companyName: companyName || '' })
  }
  closeDeleteModal()
}

const handleClick = () => {
  openDeleteModal()
}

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
  <DeleteConfirmation
    :companyName="companyName"
    v-model:isOpen="isDeleteModalOpen"
    @close="closeDeleteModal"
    @confirm="handleDelete"
  />
  <footer
    class="fixed bottom-0 left-0 w-full p-4 border-t border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-950 flex justify-end gap-4"
  >
    <Button
      v-if="!isEditing && isWebjasper"
      unstyled
      class="flex justify-center items-center w-56 h-12 scale-[0.99] rounded-[32px] pt-4 pr-3 pb-4 pl-3 bg-neutral-50 text-danger-300 hover:bg-neutral-400 dark:bg-neutral-950 border border-danger-400 dark:border-neutral-700"
      @click="handleClick"
    >
      <div class="flex items-center gap-2">
        <span>Excluir</span>
      </div>
    </Button>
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
