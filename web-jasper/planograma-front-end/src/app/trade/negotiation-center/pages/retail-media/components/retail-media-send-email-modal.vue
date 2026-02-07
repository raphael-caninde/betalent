<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { useToast } from 'primevue/usetoast'
import { ref, watch } from 'vue'

import { useRetailMediaStore } from '@/core/stores/retail-media-store'

import { RetailMediaHooks } from '../../../model/hooks/use-retail-media-hooks'

const props = defineProps({
  shareLink: {
    type: String,
    default: ''
  }
})

const toast = useToast()
const email = ref({
  to: [],
  cc: [],
  message: ''
})

const { mutate: mutateSendEmail } = RetailMediaHooks.tenant.useSendRetailMediaEmail()
const { showSendEmailModa } = storeToRefs(useRetailMediaStore())

const clearForm = () => {
  email.value = {
    to: [],
    cc: [],
    message: ''
  }
}

watch(showSendEmailModa, (newValue) => {
  if (newValue) {
    clearForm()
  }
})

const copyPublicLink = async () => {
  try {
    await navigator.clipboard.writeText(props.shareLink || window.location.href)
    toast.add({
      severity: 'success',
      summary: 'Link copiado',
      detail: 'O link foi copiado para a área de transferência',
      life: 3000
    })
  } catch (error) {
    console.error('Erro ao copiar link:', error)
    toast.add({
      severity: 'error',
      summary: 'Erro',
      detail: 'Não foi possível copiar o link',
      life: 3000
    })
  }
}

const sendEmail = async () => {
  try {
    await mutateSendEmail({
      message: email.value.message,
      publicPageUrl: window.location.href,
      email: email.value.to
    })
    showSendEmailModa.value = false
  } catch (error) {
    console.error('Erro ao enviar email:', error)
  }
}
</script>

<template>
  <Dialog
    v-model:visible="showSendEmailModa"
    modal
    class="md:w-[800px] md:h-[360px] w-full h-full"
    :closable="false"
    :pt="{
      header: {
        class: 'bg-neutral-100 dark:bg-neutral-800 font-semibold'
      },
      content: {
        class: '!p-4 md:!p-6'
      }
    }"
  >
    <template #header>
      <div class="flex justify-between items-center w-full px-2 md:px-0">
        <span class="text-lg font-semibold dark:text-neutral-100">Compartilhar por Email</span>
        <Button
          icon="pi pi-times"
          text
          rounded
          class="!text-neutral-500 dark:!text-neutral-300 !w-8 !h-8"
          @click="showSendEmailModa = false"
        />
      </div>
    </template>

    <div class="p-fluid grid gap-4 mt-4 md:mt-6 justify-center">
      <div
        class="flex flex-col md:flex-row justify-between border-b border-neutral-200 dark:border-neutral-700 gap-4"
      >
        <div class="flex flex-row field col-12">
          <label for="to" class="dark:text-neutral-300 pr-2 min-w-[40px]">Para:</label>
          <Chips
            unstyled
            id="to"
            v-model="email.to"
            separator=","
            addOnBlur
            class="w-full dark:!bg-neutral-800 dark:!text-neutral-100"
          />
        </div>
        <div class="flex flex-row field col-12">
          <label for="cc" class="dark:text-neutral-300 min-w-[40px]">Cc:</label>
          <Chips
            unstyled
            id="cc"
            v-model="email.cc"
            separator=","
            addOnBlur
            class="w-full dark:!bg-neutral-800 dark:!text-neutral-100"
          />
        </div>
      </div>

      <div class="field col-12 flex justify-center">
        <Textarea
          unstyled
          id="message"
          v-model="email.message"
          rows="6"
          class="w-full dark:!bg-neutral-800 dark:!text-neutral-100"
          placeholder="Mensagem"
        />
      </div>
    </div>

    <div class="fixed bottom-0 left-0 w-full flex flex-row justify-between gap-2 md:gap-20 p-5">
      <Button
        label="Copiar link"
        link
        icon="pi pi-paperclip"
        class="!text-primary-500 dark:!text-primary-400 !p-0 !justify-start text-sm md:text-base"
        @click="copyPublicLink"
      />
      <Button
        label="Enviar"
        @click="sendEmail"
        class="p-button-sm !text-sm md:!text-base !h-8 md:!h-auto !px-3 md:!px-4"
      />
    </div>
  </Dialog>
</template>
