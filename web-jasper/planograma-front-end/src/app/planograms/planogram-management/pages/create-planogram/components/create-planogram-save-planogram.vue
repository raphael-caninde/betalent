<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useCreatePlanogramActions } from '@/core/components/news/create-or-edit-planogram/create-planogram-actions'
import SelectStores from '@/core/components/news/selects/components/select-stores.vue'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { PlanogramHistoryHooks } from '@/core/infra/service/planogram-history-service'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'
import { CreateOrEditPlanogramFactory } from '@/infra/hooks/HTTP/planograms/create-or-edit-planogram-hooks'

const { isWebjasper } = useVerifyUserGroup()

const route = useRoute()
const router = useRouter()

const { success: successToast } = useWebjasperToast()

const { saveToStoresModal, selectedOptions, isLoading, activateOptions } =
  storeToRefs(useCreateGondolaStore())

const { formatSavePlanogramBody, usePutCreatePlanogram } = useCreatePlanogramActions()

const { putCreatedPlanogram } = usePutCreatePlanogram()

const { useActivatePlanogram, useDeactivatePlanogram, useSavePlanogram } =
  CreateOrEditPlanogramFactory()

const { mutateAsync: savePlanogram, status: isSuccess } = useSavePlanogram()
const { mutateAsync: activatePlanogram } = useActivatePlanogram()
const { mutateAsync: deactivatePlanogram } = useDeactivatePlanogram()
const { mutateAsync: savePlanogramHistory } = PlanogramHistoryHooks.useSavePlanogramHistory()

const saveToStores = ref<number[]>()

watch(saveToStoresModal, () => {
  if (saveToStoresModal.value && !isWebjasper.value) {
    handleSavePlanogram()
    saveToStoresModal.value = false
  }
})

async function handleSavePlanogram() {
  isLoading.value = true
  const savePlanogramBody = formatSavePlanogramBody()

  const planogramId = await savePlanogram({
    ...savePlanogramBody
  })

  const queries = route.query
  router.push({ query: { ...queries, planogramId } })

  selectedOptions.value.planogramId = planogramId
  saveToStoresModal.value = false

  if (saveToStores.value && isWebjasper.value) {
    saveToStores.value.forEach((storeId, index) => {
      if (storeId === selectedOptions.value.storeId) return

      savePlanogram({
        ...savePlanogramBody,
        storeId,
        planogramId: -(index + 1)
      })
    })

    saveToStoresModal.value = false
    saveToStores.value = undefined
  }

  if (isSuccess && !activateOptions.value?.activate) {
    successToast('Você enviou o planograma sem ativa-lo', 'Planograma Enviado!')
  }

  if (activateOptions.value?.activate) {
    await activatePlanogram({
      planogramId,
      tenantId: selectedOptions.value.companyId!,
      storeId: selectedOptions.value.storeId!,
      date: activateOptions.value.date
    })
  } else {
    deactivatePlanogram({
      planogramId,
      tenantId: selectedOptions.value.companyId!,
      storeId: selectedOptions.value.storeId!
    })
  }

  await putCreatedPlanogram()

  if (isWebjasper.value) {
    handleSaveHistory()
  }
}

async function handleSaveHistory() {
  const savePlanogramBodyHistory = formatSavePlanogramBody(true)

  await savePlanogramHistory(savePlanogramBodyHistory, {
    onSuccess: () => {
      successToast('Planograma salvo no histórico com sucesso!')
    }
  })
}
</script>

<template>
  <Dialog v-model:visible="saveToStoresModal" modal class="w-[480px] not-close-modal">
    <template #header>
      <p>Gostaria de salvar este mesmo planograma para outras lojas?</p>
    </template>

    <div class="w-full">
      <div class="flex gap-3 items-center mb-5">
        <i class="pi pi-exclamation-circle text-danger-400 !text-xl" />
        <p>Se sim, selecione as lojas abaixo:</p>
      </div>

      <SelectStores
        v-model="saveToStores"
        v-model:company-id="selectedOptions.companyId"
        is-multiselect
      />
    </div>

    <div class="w-full gap-4 flex justify-end mt-12">
      <Button
        class="h-10 w-full max-w-[140px]"
        label="Cancelar"
        @click="saveToStoresModal = false"
        outlined
        rounded
      />

      <Button
        class="h-10 w-full max-w-[140px]"
        label="Salvar"
        rounded
        @click="handleSavePlanogram"
      />
    </div>
  </Dialog>
</template>
