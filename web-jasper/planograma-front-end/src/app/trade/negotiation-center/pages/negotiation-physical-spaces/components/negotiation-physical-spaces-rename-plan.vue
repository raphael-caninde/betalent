<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref } from 'vue'
import { useRoute } from 'vue-router'

import { FloorPlanHooks } from '@/app/trade-marketing/pages/dashboard/components/functions/trade-service'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

const route = useRoute()
const { renamePlanModal } = storeToRefs(useNegotiationPhysicalSpacesModals())

const renamePlan = ref()

const { mutateAsync: updateFloorPlan } = FloorPlanHooks.useUpdateFloorPlan()

async function handleUpdateFloorPlan() {
  const floorPlanId = Number(route.query.floorId)

  await updateFloorPlan({
    floorPlanId,
    name: renamePlan.value
  })

  renamePlanModal.value = false
}

function handleResetData() {
  renamePlan.value = ''
}
</script>

<template>
  <Dialog
    v-model:visible="renamePlanModal"
    modal
    @hide="handleResetData"
    header="Renomear Planta"
    pt:header:class="!text-base"
    class="w-full h-dvh !min-w-[0px] lg:mx-5 lg:max-w-[500px] lg:!max-h-fit modal-mobile"
  >
    <p class="mb-3 mt-8 lg:mt-0">Escreva abaixo o nome desejado</p>
    <InputText class="mb-14" v-model="renamePlan" fluid placeholder="Digite o nome da planta" />

    <template #footer>
      <div class="absolute bottom-4 w-full justify-between left-0 flex gap-8 mt-11 px-5">
        <Button
          class="w-[200px] h-10"
          @click="renamePlanModal = false"
          label="Cancelar"
          severity="contrast"
          rounded
        />
        <Button @click="handleUpdateFloorPlan" class="w-[200px] h-10" label="Salvar" rounded />
      </div>
    </template>
  </Dialog>
</template>
