<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import type { FileUploadSelectEvent } from 'primevue/fileupload'
import { ref } from 'vue'
import { useRoute } from 'vue-router'

import { FloorPlanHooks } from '@/app/trade-marketing/pages/dashboard/components/functions/trade-service'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

const { replacePlanModal } = storeToRefs(useNegotiationPhysicalSpacesModals())

const { mutateAsync: updateFloorPlan } = FloorPlanHooks.useUpdateFloorPlan()
const route = useRoute()

const src = ref<string | null | undefined>(null)
const fileBody = ref<File>()
async function onFileSelect(event: FileUploadSelectEvent) {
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
  await updateFloorPlan({
    image: fileBody.value!,
    floorPlanId: Number(route.query.floorId)
  })
  replacePlanModal.value = false
}
</script>

<template>
  <Dialog
    v-model:visible="replacePlanModal"
    modal
    class="!min-w-[0px] mx-5 max-w-[1400px] !max-h-[90dvh] !rounded-xl"
    header="Renomear Planta"
    pt:header:class="!text-base"
  >
    <template #header
      ><div class="text-base lg:text-2xl font-bold lg:text-center w-full">
        Substituir Planta
      </div></template
    >

    <div>
      <p class="font-bold mb-4">Deseja gerar todo plano de fundo a partir desta nova planta?</p>

      <div class="flex items-center gap-2">
        <i class="pi pi-exclamation-circle text-red-500 !text-xl" />
        <p>Ao optar por gerar, não irá modificar os pontos com negociações.</p>
      </div>

      <div class="flex flex-col gap-4 mt-5 lg:flex-row lg:gap-10 lg:mt-16">
        <div class="relative lg:w-[320px] h-full card flex flex-col items-center justify-center">
          <FileUpload
            unstyled
            mode="basic"
            customUpload
            @select="onFileSelect"
            auto
            class="absolute opacity-0 inset-0 w-full lg:w-[320px] h-full"
            pt:input:class="hidden"
          />

          <Button
            unstyled
            label="Gerar Novo"
            type="submit"
            class="font-medium rounded-full w-full lg:w-[320px] h-10 text-neutral-500 border-[1px] border-neutral-400 dark:border-neutral-500 md:text-nowrap"
          />
        </div>
        <Button
          @click="replacePlanModal = false"
          class="w-full lg:w-[320px] h-10"
          label="Manter plano atual"
          rounded
        />
      </div>
    </div>
  </Dialog>
</template>
