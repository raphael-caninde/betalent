<script setup lang="ts">
import { ref } from 'vue'

import BottomBar from '@/core/components/bottom-bar.vue'

import DeleteConfirmation from './delete-store-confirmation.vue'

interface FooterTabProps {
  storeId?: number
  storeName?: string
}

const { storeName } = defineProps<FooterTabProps>()
const isEditing = defineModel<boolean>('isEditing')
const formState = defineModel<any>('formState')
const originalState = defineModel<any>('originalState')

const isDeleteModalOpen = ref(false)

const startEditing = () => {
  isEditing.value = true
}

const cancelEditing = () => {
  isEditing.value = false
  formState.value = { ...originalState.value }
}
</script>
<template>
  <DeleteConfirmation :storeName="storeName" v-model:isDeleteModalOpen="isDeleteModalOpen" />

  <BottomBar>
    <Button
      v-if="!isEditing"
      unstyled
      class="flex justify-center items-center w-56 h-12 scale-[0.99] rounded-[32px] pt-4 pr-3 pb-4 pl-3 bg-neutral-50 text-danger-300 hover:bg-neutral-400 dark:bg-neutral-950 border border-danger-400 dark:border-neutral-700"
      @click="isDeleteModalOpen = true"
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
        type="submit"
      >
        Salvar
      </Button>
    </template>
  </BottomBar>
</template>
