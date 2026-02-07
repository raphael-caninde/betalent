<script setup lang="tsx">
import { UnImageUpload } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import ModalComponent from '@/core/components/news/modal-component.vue'
import { useScheduledVisitsStore } from '@/core/stores/scheduled-visits-store'
import { CheckInAndCheckOutHooksFactory } from '@/infra/hooks/HTTP/planograms/scheduled-visits/check-in-and-check-out-hooks'

const { checkInModal } = storeToRefs(useScheduledVisitsStore.CheckInAndCheckOut())
const { useCheckIn, useGetScheduledVisit } = CheckInAndCheckOutHooksFactory()

interface FileSelectEvent {
  files: File[]
}

const router = useRouter()
const hash = router.currentRoute.value.params.id as string

const params = computed(() => {
  return hash
})

const { data: scheduledVisit } = useGetScheduledVisit(params)
const { mutateAsync: checkIn } = useCheckIn()

const fileBody = ref<File>()
const src = ref<string>()

const handleCheckIn = async () => {
  await checkIn({ image: fileBody.value!, scheduledVisitId: scheduledVisit.value!.data!.id! })
  checkInModal.value = false
}

function onFileSelect(event: FileSelectEvent) {
  const file = event.files[0]
  const reader = new FileReader()

  if (!file) return

  fileBody.value = file

  reader.onload = async (e) => {
    if (e.target?.result) {
      src.value = e.target.result as string
    }
  }

  reader.readAsDataURL(file)
}
</script>

<template>
  <ModalComponent v-model:visible="checkInModal" header="Enviar Foto">
    <div class="flex flex-col justify-center items-center p-5">
      <div
        class="w-full flex flex-col items-center justify-center space-y-4 border-2 border-dashed border-neutral-600 dark:border-neutral-400"
      >
        <div
          class="relative w-full card flex flex-col items-center justify-center gap-6 !h-[500px]"
        >
          <FileUpload
            v-if="!src"
            unstyled
            mode="basic"
            @select="onFileSelect"
            customUpload
            accept="image/**"
            auto
            severity="secondary"
            class="absolute opacity-0 inset-0 w-full h-full"
            pt:input:class="opacity-0 inset-0 w-full h-full"
          />
          <UnImageUpload class="!w-12 !h-12" v-if="!src" />

          <span v-if="!src" class="text-neutral-600 dark:text-neutral-400">
            Clique aqui para tirar uma foto atual da gôndola
          </span>
          <div class="relative max-h-full max-w-full p-4">
            <img v-if="src" :src="src" alt="" class="max-h-full max-w-full shadow-md rounded-xl" />

            <button
              v-if="src"
              @click="src = undefined"
              class="absolute top-1 right-1 bg-neutral-100 dark:bg-neutral-900 text-neutral-950 dark:text-neutral-50 rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition duration-200"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="flex w-full gap-8 lg:justify-end">
        <Button
          @click="checkInModal = false"
          rounded
          severity="contrast"
          class="w-full lg:max-w-[240px] h-12"
          label="Cancelar"
        />

        <Button
          @click="handleCheckIn"
          rounded
          label="Continuar Check-In"
          class="w-full lg:max-w-[240px] h-12"
        />
      </div>
    </template>
  </ModalComponent>
</template>
