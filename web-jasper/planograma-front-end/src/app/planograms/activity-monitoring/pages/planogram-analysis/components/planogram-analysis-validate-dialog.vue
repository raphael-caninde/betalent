<script setup lang="tsx">
import { computed, ref } from 'vue'

import { useApprovePlanogram } from '@/app/planograms/activity-monitoring/model/hooks/use-approve-planogram'
import GondolaDesktopComponent from '@/core/components/gondola/gondola-component/gondola-desktop-component.vue'
import SlideSearchIcon from '@/core/components/icons/slide-search-icon.vue'
import StatusLabel from '@/core/components/status/status-label.vue'
import { useGetPlanogramsMount } from '@/core/model/hooks/use-get-planograms-mount'

const approvePlanogramParams = defineModel<{
  planogramId: number
  storeId: number
  tenantId: number
}>('approvePlanogramParams')
const planogramsInformations = defineModel<{
  storeName: string
  tenantName: string
  support: string
  status: string
  approvedBy: string
}>('planogramsInformations')

const gondulaParams = computed(() => {
  return { planogramId: approvePlanogramParams.value?.planogramId }
})
const { data: gondulas } = useGetPlanogramsMount(gondulaParams)

const validatePlanogramVisible = defineModel<boolean>('validatePlanogramVisible')
const requestReviewVisible = defineModel<boolean>('requestReviewVisible')

const { mutateAsync: approvePlanogram } = useApprovePlanogram()

async function handleValidatePlanogram() {
  await approvePlanogram(approvePlanogramParams.value!)
  validatePlanogramVisible.value = false
}

const activeZoom = ref()

function clearParams() {
  approvePlanogramParams.value = {
    planogramId: 0,
    storeId: 0,
    tenantId: 0
  }
}

const moreInformations = ref()
</script>

<template>
  <Dialog
    v-model:visible="validatePlanogramVisible"
    header="Validar Planograma"
    modal
    @update:visible="clearParams"
    class="!max-h-[95dvh] xl: w-[90dvw]"
  >
    <template #default>
      <div>
        <div class="flex flex-col mb-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
          <div class="flex gap-2 max-lg:hidden">
            <p>Zoom</p>
            <ToggleSwitch v-model="activeZoom" />
          </div>

          <div
            class="flex flex-col items-center gap-4 w-full mb-8 lg:flex-row lg:mb-0 lg:w-fit"
            @click="moreInformations = true"
          >
            <i class="pi pi-exclamation-circle !text-xl text-danger-500" />
            Mais informações
          </div>

          <div class="flex gap-2 lg:hidden">
            <p>Zoom</p>
            <ToggleSwitch v-model="activeZoom" />
          </div>
        </div>

        <div class="flex h-fit py-10 pb-14 px-10 overflow-auto">
          <GondolaDesktopComponent v-model:gondulas="gondulas" :activeZoom="activeZoom" />
        </div>

        <div class="w-full flex items-center justify-center gap-10 mt-8 lg:mt-16">
          <Button
            label="Solicitar Revisão"
            class="!bg-danger-400 !border-none !rounded-full !text-neutral-50 !max-w-[210px] !text-sm !h-10 w-full"
            @click="requestReviewVisible = true"
          >
            <template #default>
              <p>Solicitar Revisão</p>
              <SlideSearchIcon class="!w-6 fill-neutral-50" />
            </template>
          </Button>
          <Button
            label="Aprovar"
            icon="pi pi-check"
            iconPos="right"
            class="!bg-success-500 !border-none !rounded-full !text-neutral-50 !max-w-[210px] !text-sm !h-10 !px-5 w-full"
            @click="() => handleValidatePlanogram()"
          />
        </div>
      </div>
    </template>
  </Dialog>

  <Dialog
    v-model:visible="moreInformations"
    header="INFORMAÇÕES PLANOGRAMA"
    modal
    class="xl:w-[90dvw] max-w-[1110px] !rounded-lg"
  >
    <template #header>
      <div class="w-full text-neutral-700 dark:text-neutral-300 text-2xl font-bold">
        INFORMAÇÕES PLANOGRAMA
      </div>
    </template>
    <template #default>
      <div class="flex flex-wrap gap-5">
        <div class="flex gap-2 text-neutral-600 dark:text-neutral-400">
          <span class="font-semibold">Empresa: </span>
          {{ planogramsInformations?.tenantName }}
        </div>

        <div class="flex gap-2 text-neutral-600 dark:text-neutral-400">
          <span class="font-semibold">Loja: </span>
          {{ planogramsInformations?.storeName }}
        </div>

        <div class="flex gap-2 text-neutral-600 dark:text-neutral-400">
          <span class="font-semibold">Suporte: </span>
          {{ planogramsInformations?.support }}
        </div>

        <div class="flex gap-2 text-neutral-600 dark:text-neutral-400">
          <span class="font-semibold">Data: </span>
        </div>

        <div class="flex gap-2 text-neutral-600 dark:text-neutral-400">
          <span class="font-semibold">Status: </span>

          <StatusLabel v-model:status="planogramsInformations!.status" />
        </div>

        <div class="flex gap-2 text-neutral-600 dark:text-neutral-400">
          <span class="font-semibold">Aprovado por: </span>
          {{ planogramsInformations?.approvedBy }}
        </div>
      </div>
    </template>
  </Dialog>
</template>
