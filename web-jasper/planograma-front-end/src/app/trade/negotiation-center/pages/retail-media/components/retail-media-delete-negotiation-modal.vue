<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import ExclamationCircleIcon from '@/core/components/icons/exclamation-circle-icon.vue'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'

import { RetailMediaHooks } from '../../../model/hooks/use-retail-media-hooks'

const router = useRouter()
const negotiationId = router.currentRoute.value.params.negotiationId as string

const { deleteNegotiationModal } = storeToRefs(useRetailMediaStore())

const confirmationText = ref('')
const isInvalid = ref(false)

const isConfirmed = computed(() => {
  return confirmationText.value === 'Excluir negociação'
})

const closeModal = () => {
  confirmationText.value = ''
  isInvalid.value = false
  deleteNegotiationModal.value = false
}

const confirmDelete = () => {
  if (isConfirmed.value) {
    deleteRetailMedia(Number(negotiationId))
    closeModal()
    router.push('/trade/retail-media')
  } else {
    isInvalid.value = true
  }
}

const { mutate: deleteRetailMedia } = RetailMediaHooks.tenant.useDeleteRetailMedia()
</script>

<template>
  <Dialog
    v-model:visible="deleteNegotiationModal"
    modal
    header="Excluir Negociação"
    class="!rounded-lg max-sm:w-[90dvw]"
    @hide="closeModal"
  >
    <template #default>
      <div class="max-w-[560px] mx-auto">
        <div class="flex flex-col gap-11 flex-1">
          <div class="flex items-start gap-4">
            <ExclamationCircleIcon class="w-8 h-10 min-w-8 fill-danger-500" />
            <p class="text-sm text-neutral-950 dark:text-neutral-300">
              Ao excluir você perderá tudo relacionado a esta negociação.
            </p>
          </div>

          <div class="flex flex-col gap-4">
            <p class="text-sm text-neutral-950 dark:text-neutral-300">
              Escreva "Excluir negociação" e confirme
            </p>
            <InputText
              v-model="confirmationText"
              placeholder="Excluir negociação"
              class="w-full"
              :class="{ 'border-red-500': isInvalid }"
            />
            <div v-if="isInvalid" class="text-red-500 text-sm">
              Escreva ”Excluir negociação” e confirme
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
