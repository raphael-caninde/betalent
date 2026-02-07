<script setup lang="tsx">
import { UnImageUpload } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import ModalComponent from '@/core/components/news/modal-component.vue'
import { useScheduledVisitsStore } from '@/core/stores/scheduled-visits-store'
import { CheckInAndCheckOutHooksFactory } from '@/infra/hooks/HTTP/planograms/scheduled-visits/check-in-and-check-out-hooks'

interface FileSelectEvent {
  files: File[]
}

const { checkOutModal } = storeToRefs(useScheduledVisitsStore.CheckInAndCheckOut())
const { useCheckOut, useGetScheduledVisit } = CheckInAndCheckOutHooksFactory()

const router = useRouter()
const hash = router.currentRoute.value.params.id as string

const params = computed(() => {
  return hash
})

const { data: scheduledVisit } = useGetScheduledVisit(params)
const { mutateAsync: checkOut } = useCheckOut()

const checkoutObservation = ref('')

const fileBodyCheckout = ref<File>()
const srcCheckout = ref<string>()

function onFileSelectCheckOut(event: FileSelectEvent) {
  const file = event.files[0]
  const reader = new FileReader()

  if (!file) return
  fileBodyCheckout.value = file

  reader.onload = async (e) => {
    if (e.target?.result) {
      srcCheckout.value = e.target.result as string
    }
  }

  reader.readAsDataURL(file)
}

const handleCheckOut = async () => {
  await checkOut({
    image: fileBodyCheckout.value!,
    scheduledVisitId: scheduledVisit.value!.data!.id!,
    checkOutObservation: checkoutObservation.value
  })
  checkOutModal.value = false
}
</script>

<template>
  <ModalComponent v-model:visible="checkOutModal" header="Enviar Foto">
    <div class="flex flex-col lg:flex-row justify-between items-start overflow-auto gap-10">
      <div
        class="w-full flex flex-col flex-1 items-center justify-center space-y-4 border-2 border-dashed border-neutral-600 dark:border-neutral-400"
      >
        <div class="relative card flex flex-col items-center justify-center gap-6 !h-[500px]">
          <FileUpload
            v-if="!srcCheckout"
            unstyled
            mode="basic"
            @select="onFileSelectCheckOut"
            customUpload
            accept="image/*"
            auto
            severity="secondary"
            class="absolute opacity-0 inset-0 w-full h-full"
            pt:input:class="opacity-0 inset-0 w-full h-full"
          />
          <UnImageUpload class="!w-12 !h-12" v-if="!srcCheckout" />
          <span v-if="!srcCheckout" class="text-neutral-600 dark:text-neutral-400">
            Clique aqui para tirar uma foto atual da gôndola
          </span>
          <div class="relative max-h-full max-w-full p-4">
            <img
              v-if="srcCheckout"
              :src="srcCheckout"
              alt=""
              class="max-h-full max-w-full shadow-md rounded-xl"
            />

            <button
              v-if="srcCheckout"
              @click="srcCheckout = undefined"
              class="absolute top-1 right-1 bg-neutral-100 dark:bg-neutral-900 text-neutral-950 dark:text-neutral-50 rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition duration-200"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
      <div class="w-full lg:w-96 flex flex-col lg:ml-4 max-md:mt-4 gap-5">
        <label for="detail" class="text-base font-semibold"
          >Caso necessário, adicione uma observação</label
        >
        <Textarea
          name="detail"
          placeholder="Escreva a observação aqui..."
          rows="5"
          class="w-full"
          v-model="checkoutObservation"
        ></Textarea>
      </div>
    </div>

    <template #footer>
      <div class="flex w-full gap-8 lg:justify-end">
        <Button
          @click="checkOutModal = false"
          rounded
          severity="contrast"
          class="w-full lg:max-w-[240px] h-12"
          label="Cancelar"
        />

        <Button
          @click="handleCheckOut"
          rounded
          label="Continuar Check-Out"
          class="w-full lg:max-w-[240px] h-12"
        />
      </div>
    </template>
  </ModalComponent>
</template>
