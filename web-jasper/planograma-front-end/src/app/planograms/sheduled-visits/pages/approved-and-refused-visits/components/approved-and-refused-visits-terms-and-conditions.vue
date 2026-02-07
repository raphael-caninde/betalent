<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'

import { termsAndConditions } from '@/app/planograms/sheduled-visits/model/models/terms-and-conditions'
import { useScheduledVisitsStore } from '@/core/stores/scheduled-visits-store'
import { ApprovedAndRefusedVisitsHooksFactory } from '@/infra/hooks/HTTP/planograms/scheduled-visits/approved-and-refused-visits-hooks'

const { termsAndConditionsModal, scheduledVisitId } = storeToRefs(
  useScheduledVisitsStore.ApprovedAndRefusedVisits()
)

const { useAcceptOrRejectBudget } = ApprovedAndRefusedVisitsHooksFactory()

const { mutateAsync: acceptOrRejectBudget } = useAcceptOrRejectBudget()

const checked = ref(false)
const showError = ref(false)

async function handleAcceptTerms() {
  if (checked.value) {
    showError.value = false

    await acceptOrRejectBudget({ agreedToTerms: true, scheduledVisitId: scheduledVisitId.value! })
    termsAndConditionsModal.value = false
  } else {
    showError.value = true
  }
}

function handleDiscordTerms() {
  termsAndConditionsModal.value = false
}

function onHide() {
  checked.value = false
  showError.value = false
  scheduledVisitId.value = undefined
}
</script>

<template>
  <Dialog
    v-model:visible="termsAndConditionsModal"
    modal
    unstyled
    pt:mask:class="bg-black/50 dark:bg-black/80"
    pt:header:class="hidden"
    @hide="onHide"
    class="relative max-h-screen overflow-hidden max-md:h-screen max-w-6xl bg-neutral-50 dark:bg-neutral-950 border-[1px] border-neutral-100 dark:border-neutral-900 text-neutral-950 dark:text-neutral-50 md:rounded-xl flex flex-col"
  >
    <div class="py-8 border-b-[1px] dark:border-neutral-900">
      <span class="flex justify-center font-bold text-2xl">{{ termsAndConditions.title }}</span>
    </div>
    <section class="p-8 overflow-y-auto max-h-[calc(100vh-15rem)]">
      <div v-for="(paragraf, index) in termsAndConditions.content" :key="index">
        <p class="indent-3 text-sm text-justify">{{ paragraf }}</p>
        <br />
      </div>
    </section>
    <div
      class="absolute md:static bottom-0 px-4 left-0 w-full h-36 md:h-20 flex flex-col md:flex-row gap-4 items-center justify-center bg-neutral-50 dark:bg-neutral-950"
    >
      <div class="flex flex-col items-start justify-center gap-2 w-full">
        <div class="flex items-center gap-2">
          <Checkbox
            v-model="checked"
            inputId="i-agree"
            binary
            @update:modelValue="(e: boolean) => e && showError === false"
          />
          <label class="text-xs" for="i-agree">
            DECLARO QUE LI E CONCORDO COM OS TERMOS E CONDIÇÕES</label
          >
        </div>
        <span v-if="showError" class="text-red-500 text-xs">
          Você precisa confirmar que leu e concordar com os termos para prosseguir.
        </span>
      </div>
      <div class="flex flex-row h-9 w-full gap-4 md:justify-end">
        <Button
          @click="handleDiscordTerms"
          unstyled
          class="flex flex-row justify-center items-center w-full md:w-48 h-full gap-2 rounded-full text-neutral-50 dark:text-neutral-950 bg-danger-400"
          >Discordo</Button
        >
        <Button
          @click="handleAcceptTerms"
          unstyled
          class="flex flex-row justify-center items-center w-full md:w-48 h-full gap-2 rounded-full text-neutral-50 dark:text-neutral-950 bg-success-500"
          >Concordo</Button
        >
      </div>
    </div>
  </Dialog>
</template>
