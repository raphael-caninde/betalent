<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import ModalComponent from '@/core/components/news/modal-component.vue'
import { useHandlePrint } from '@/core/components/news/use-handle-print'
import HeaderExport from '@/core/components/table-component/components/header-export.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramsMount } from '@/core/model/hooks/use-get-planograms-mount'
import useResetCreateGondolaVisualization from '@/core/model/hooks/use-reset-gondola-visualization'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'

import { useFixtureComponent } from '../../../model/hooks/use-get-fixture-component'
import { ValidatePlanogramHooksFactory } from '../logic/validate-planogram-hooks'
import { useValidatePlanogramStore } from '../logic/validate-planogram-store'
import ValidatePlanogramPrint from './validate-planogram-print.vue'

const route = useRoute()
const router = useRouter()
const { isWebjasper } = useVerifyUserGroup()

const { planogramId, storeId, validatePlanogramDialog, revisionPlanogramDialog } = storeToRefs(
  useValidatePlanogramStore()
)

const params = computed(() => {
  const queries = route.query
  const { companyId } = useFormatQueries(queries)

  return { planogramId: planogramId.value, companyId }
})
const { data: gondulas } = useGetPlanogramsMount(params)
const { isZoomActive } = storeToRefs(useGondolaVisualizationStore())

const { useValidatePlanogram } = ValidatePlanogramHooksFactory()
const { mutateAsync: validatePlanogram } = useValidatePlanogram()

async function handleValidatePlanogram() {
  await validatePlanogram(planogramId.value!)
  validatePlanogramDialog.value = false
}

function handleHide() {
  planogramId.value = undefined
  storeId.value = undefined
  useResetCreateGondolaVisualization()
}

const exportParams = computed(() => {
  const queries = route.query
  const { companyId } = useFormatQueries(queries)

  return {
    company_id: companyId,
    store_id: storeId.value,
    planogram_id: planogramId.value
  }
})

const { handleExport: exportCSV } = useExportTableData('csv', 'planograms_validation', exportParams)
const { handleExport: exportXLSX } = useExportTableData(
  'xlsx',
  'planograms_validation',
  exportParams
)

function handlePrint() {
  setTimeout(() => {
    useHandlePrint()
  }, 1000)
}

function handleEdit() {
  const { companyId } = params.value

  if (isWebjasper.value) {
    router.push(
      `editar?planogramId=${planogramId.value}&storeId=${storeId.value}&companyId=${companyId}`
    )
    return
  }
  router.push(`editar?planogramId=${planogramId.value}&storeId=${storeId.value}`)
  validatePlanogramDialog.value = false
}

const { CurrentComponent, keepAliveInclude } = useFixtureComponent(
  computed(() => gondulas.value?.fixtureType)
)
</script>

<template>
  <ModalComponent
    v-model:visible="validatePlanogramDialog"
    header="VALIDAR PLANOGRAMA"
    @hide="handleHide"
  >
    <div>
      <div class="flex flex-col mb-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
        <div class="flex gap-2 max-lg:hidden">
          <p>Zoom</p>
          <ToggleSwitch v-model="isZoomActive" />
        </div>

        <div class="flex flex-col items-center gap-4 w-full mb-8 lg:flex-row lg:mb-0 lg:w-fit">
          <p>Relação de dados que fazem parte do planograma</p>

          <div>
            <HeaderExport :csv="exportCSV" :xlsx="exportXLSX" :pdf="handlePrint" />
          </div>
        </div>

        <div class="flex gap-2 lg:hidden">
          <p>Zoom</p>
          <ToggleSwitch v-model="isZoomActive" />
        </div>
      </div>

      <div
        class="w-full pt-20 h-fit px-10 overflow-x-auto flex flex-col pb-12 max-md:pb-0 max-md:px-0 view-planogram"
      >
        <KeepAlive :include="keepAliveInclude">
          <component
            :is="CurrentComponent"
            v-model:gondulas="gondulas"
            :activeZoom="isZoomActive"
          />
        </KeepAlive>
      </div>
    </div>

    <template v-slot:footer>
      <div class="w-full flex items-center justify-center gap-2 lg:gap-4 mt-5">
        <Button
          label="Editar"
          severity="secondary"
          rounded
          class="w-full max-w-[240px] h-12"
          icon="pi pi-pencil"
          icon-class="!text-sm"
          iconPos="right"
          @click="handleEdit"
        />
        <Button
          label="Solicitar Revisão"
          class="w-full max-w-[240px] h-12"
          severity="danger"
          rounded
          @click="revisionPlanogramDialog = true"
          :disabled="isWebjasper"
          icon="pi pi-undo"
          iconPos="right"
        />

        <Button
          label="Aprovar"
          icon="pi pi-check"
          iconPos="right"
          severity="success"
          class="w-full max-w-[240px] h-12"
          rounded
          @click="() => handleValidatePlanogram()"
          :disabled="isWebjasper"
        />
      </div>
    </template>
  </ModalComponent>

  <ValidatePlanogramPrint
    class="w-full h-0 right-0 bottom-2 overflow-hidden"
    id="print"
    v-model:gondulas="gondulas"
  />
</template>
