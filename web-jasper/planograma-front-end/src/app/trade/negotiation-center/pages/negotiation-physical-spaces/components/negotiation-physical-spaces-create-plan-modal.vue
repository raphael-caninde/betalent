<script setup lang="tsx">
import { ClFileUpload } from '@kalimahapps/vue-icons'
import { storeToRefs } from 'pinia'
import type { FileUploadSelectEvent } from 'primevue/fileupload'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { FloorPlanHooks } from '@/app/trade-marketing/pages/dashboard/components/functions/trade-service'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

const route = useRoute()
const router = useRouter()

const storeId = computed(() => {
  const storeIdQuery = Number(route.query.storeId)

  return storeIdQuery
})

const { data: floorPlan } = FloorPlanHooks.useGetFloorPlanByStore(storeId)

const { mutateAsync: createFloorPlan } = FloorPlanHooks.useCreateFloorPlan()
const { createPlanModal } = storeToRefs(useNegotiationPhysicalSpacesModals())

const src = ref<string | null | undefined>(null)
const fileBody = ref<File>()
async function onFileSelect(event: FileUploadSelectEvent) {
  const file = event.files[0]
  const reader = new FileReader()
  const floor = (floorPlan.value?.data?.length || 0) + 1

  if (!file || !floor) return

  fileBody.value = file

  reader.onload = async (e) => {
    if (e.target?.result) {
      src.value = e.target.result as string
    }
  }

  reader.readAsDataURL(file)
  await createFloorPlan({
    image: fileBody.value!,
    floor,
    storeId: storeId.value,
    name: `Planta ${floor}`
  })
  createPlanModal.value = false
}

async function handleCreatePlanWithoutPlan() {
  const floor = (floorPlan.value?.data?.length || 0) + 1

  if (!floor) return

  await createFloorPlan({
    image: fileBody.value!,
    floor,
    storeId: storeId.value,
    name: `Planta ${floor}`
  })
  createPlanModal.value = false
}

function handleResetData() {
  const isCreation = route.query.isCreation
  if (isCreation) {
    router.push({
      query: {
        undefined
      }
    })
  }

  src.value = null
  fileBody.value = undefined
}
</script>

<template>
  <Dialog
    v-model:visible="createPlanModal"
    modal
    header="Escolha o formato desejado"
    pt:header:class="!text-base"
    @hide="handleResetData"
  >
    <div class="flex gap-8">
      <div class="w-[200px] p-4 pb-0 rounded-xl border border-neutral-200 dark:border-neutral-800">
        <div
          class="relative w-full h-[220px] flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-800 border-dashed"
        >
          <FileUpload
            unstyled
            mode="basic"
            customUpload
            accept="image/**"
            @select="onFileSelect"
            auto
            class="absolute opacity-0 inset-0 w-full h-full"
            pt:input:class="hidden"
          />

          <ClFileUpload class="!w-11 !h-11 text-neutral-300 dark:text-neutral-700" />
        </div>

        <p class="mt-5 mb-7 font-semibold">Anexar planta</p>
      </div>

      <Button unstyled @click="handleCreatePlanWithoutPlan">
        <div
          class="w-[200px] p-4 pb-0 rounded-xl border border-neutral-200 dark:border-neutral-800"
        >
          <div
            class="w-full h-[220px] flex items-center justify-center rounded-xl border border-neutral-200 dark:border-neutral-800 border-dashed"
          >
            <i class="pi pi-plus-circle !text-[36px] text-neutral-300 dark:text-neutral-700" />
          </div>

          <p class="mt-5 mb-7 font-semibold">Iniciar sem planta</p>
        </div>
      </Button>
    </div>
  </Dialog>
</template>
