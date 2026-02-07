<script setup lang="ts">
import { computed, ref } from 'vue'

import ExclamationCircleIcon from '@/core/components/icons/exclamation-circle-icon.vue'

import { useDeleteOpportunity } from '../../../model/hooks/use-delete-opportunity'
import type { Opportunity } from '../../../model/models/opportuny'

const { mutate: deleteOpportunity } = useDeleteOpportunity()

const model = defineModel<boolean>({ required: true })
const opportunity = defineModel<Opportunity | null>('opportunity')

const confirmationText = ref('')
const isInvalid = ref(false)

const isConfirmed = computed(() => {
  return confirmationText.value === 'Excluir oportunidade'
})

const closeModal = () => {
  confirmationText.value = ''
  isInvalid.value = false
  model.value = false
}

const confirmDelete = () => {
  if (isConfirmed.value && opportunity.value) {
    deleteOpportunity(Number(opportunity.value?.id))
    closeModal()
  } else {
    isInvalid.value = true
  }
}
</script>

<template>
  <Dialog
    v-model:visible="model"
    modal
    :header="`Tem certeza que deseja excluir a oportunidade?`"
    class="!rounded-lg max-sm:w-[90dvw]"
    @hide="closeModal"
  >
    <template #default>
      <div class="max-w-[560px] mx-auto">
        <div class="flex flex-col gap-11 flex-1">
          <div class="flex items-start gap-2">
            <ExclamationCircleIcon class="w-8 h-10 min-w-8 fill-danger-500" />
            <p class="text-base text-neutral-600 dark:text-neutral-300 mt-1">
              Ao excluir você perderá todas as configurações desta oportunidade
            </p>
          </div>

          <div class="flex flex-col gap-4">
            <p class="text-sm text-neutral-950 dark:text-neutral-300">
              Escreva ”Excluir oportunidade” e confirme
            </p>
            <InputText
              v-model="confirmationText"
              placeholder="Excluir oportunidade"
              class="w-full"
              :class="{ 'border-red-500': isInvalid }"
            />
            <div v-if="isInvalid" class="text-red-500 text-sm">
              O texto digitado não corresponde ao esperado.
            </div>
          </div>
        </div>

        <div class="flex justify-between gap-2 mt-8">
          <Button
            unstyled
            class="flex items-center justify-center w-[215px] h-[40px] rounded-[32px] gap-2 px-3 py-4 border border-neutral-300 dark:border-neutral-600 bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-200 dark:hover:bg-neutral-600"
            @click="closeModal"
          >
            Cancelar
          </Button>
          <Button
            unstyled
            class="flex items-center justify-center w-[215px] h-[40px] rounded-[32px] gap-2 px-3 py-4 text-white transition-colors"
            :class="{
              'bg-red-500 hover:bg-red-600': isConfirmed,
              'bg-neutral-400 cursor-not-allowed dark:bg-neutral-900 dark:opacity-50': !isConfirmed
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
