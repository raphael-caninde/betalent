<script setup lang="tsx">
import { ref } from 'vue'

import { ReportHooks } from '../../../model/hooks/execution-report-hooks'

const email = ref({
  to: [],
  cc: [],
  message: '',
  retailMediaItemsPublicUrl: ''
})

const { mutate: mutateSendEmail } = ReportHooks.tenant.useSendEmail()

const showSendEmailModal = defineModel<boolean>('showSendEmailModal')

const sendEmail = async () => {
  try {
    await navigator.clipboard.writeText(window.location.href)

    await mutateSendEmail({
      email: email.value.to,
      message: email.value.message,
      retailMediaItemsPublicUrl: window.location.href
    })

    showSendEmailModal.value = false
  } catch (error) {
    console.error('Erro ao enviar email:', error)
  }
}
</script>
<template>
  <Dialog
    v-model:visible="showSendEmailModal"
    modal
    class="!max-h-[100dvh] max-w-3xl w-full"
    :closable="false"
    :pt="{
      header: {
        class: 'bg-neutral-100 dark:bg-neutral-950 font-semibold'
      }
    }"
  >
    <template #header>
      <div class="flex justify-between items-center w-full">
        <span class="text-lg font-semibold">Compartilhar por Email</span>
        <div class="flex items-center gap-2">
          <Button label="Enviar" @click="sendEmail" class="p-button-sm" />
          <Button
            icon="pi pi-times"
            class="p-button-sm p-button-text"
            @click="showSendEmailModal = false"
            aria-label="Fechar"
          />
        </div>
      </div>
    </template>

    <div class="flex flex-col gap-4 mt-6 px-1">
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-1">
          <label for="to" class="text-sm font-medium text-neutral-700 dark:text-neutral-200"
            >Para</label
          >
          <Chips
            id="to"
            v-model="email.to"
            separator=","
            addOnBlur
            class="w-full"
            :pt="{
              input: {
                class: 'outline-none text-sm py-1'
              },

              removeTokenIcon: {
                class: 'text-blue-500 hover:text-blue-700 cursor-pointer'
              }
            }"
          />
        </div>

        <div class="flex flex-col gap-1">
          <label for="cc" class="text-sm font-medium text-neutral-700 dark:text-neutral-200"
            >Cc</label
          >
          <Chips
            id="cc"
            v-model="email.cc"
            separator=","
            addOnBlur
            class="w-full"
            :pt="{
              input: {
                class: 'outline-none text-sm py-1'
              },
              removeTokenIcon: {
                class: 'text-blue-500 hover:text-blue-700 cursor-pointer'
              }
            }"
          />
        </div>
      </div>

      <div class="flex flex-col gap-1">
        <label for="message" class="text-sm font-medium text-neutral-700 dark:text-neutral-200"
          >Mensagem</label
        >
        <Textarea
          unstyled
          id="message"
          v-model="email.message"
          rows="5"
          class="w-full dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 rounded-md px-2 py-1"
          placeholder="Escreva sua mensagem..."
        />
      </div>
    </div>
  </Dialog>
</template>
