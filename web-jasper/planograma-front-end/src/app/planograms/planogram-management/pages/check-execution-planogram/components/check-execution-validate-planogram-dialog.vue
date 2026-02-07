<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'

import { useApproveExecution } from '@/app/planograms/planogram-management/model/hooks/use-approve-execution'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramsMount } from '@/core/model/hooks/use-get-planograms-mount'
import useResetCreateGondolaVisualization from '@/core/model/hooks/use-reset-gondola-visualization'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'

import IconFormat from '../../../../../../core/components/icon-format.vue'
import { useFixtureComponent } from '../../../model/hooks/use-get-fixture-component'
import type { CheckExecutionSelectedOptions } from '../../../model/models/check-execution'

const route = useRoute()
const { isWebjasper } = useVerifyUserGroup()

const planogramId = defineModel<number>('planogramId')
const { isZoomActive } = storeToRefs(useGondolaVisualizationStore())
const params = computed(() => {
  const queries = route.query
  const { companyId } = useFormatQueries(queries) as CheckExecutionSelectedOptions
  return { planogramId: planogramId.value, companyId }
})

const { data: gondulas } = useGetPlanogramsMount(params)

const validatePlanogramVisible = defineModel<boolean>('validatePlanogramVisible')
const rejectPlanogramVisible = defineModel<boolean>('rejectPlanogramVisible')
const images = defineModel<string[]>('images')

//TODO: CONFIRMAR QUAIS SÃO OS DADOS CERTOS PARA O EXPORT DESSA PÁGINA
//const { handleExport: exportCSV } = useExportTableData('csv', 'planograms_validation')
//const { handleExport: exportXLSX } = useExportTableData('xlsx', 'planograms_validation')

const { exportFile, items, toggle } = useExportTableFile()

const { mutateAsync: approveExecution } = useApproveExecution()

async function handleValidatePlanogram() {
  if (!planogramId.value) return
  await approveExecution(planogramId.value)
  validatePlanogramVisible.value = false
}

onUnmounted(() => {
  planogramId.value = -1
  useResetCreateGondolaVisualization()
})

const { CurrentComponent, keepAliveInclude } = useFixtureComponent(
  computed(() => gondulas.value?.fixtureType)
)
</script>

<template>
  <div>
    <Dialog
      v-model:visible="validatePlanogramVisible"
      header="Validar Planograma"
      modal
      class="!max-h-[95dvh] xl: w-[95dvw]"
    >
      <template #default>
        <div>
          <div class="flex flex-col mb-8 lg:flex-row lg:items-center lg:justify-between lg:px-12">
            <div class="flex gap-2 max-lg:hidden">
              <p>Zoom</p>
              <ToggleSwitch v-model="isZoomActive" />
            </div>

            <div class="flex flex-col items-center gap-4 w-full mb-8 lg:flex-row lg:mb-0 lg:w-fit">
              <p>Relação de dados que fazem parte do planograma</p>
              <Button
                unstyled
                class="w-full !rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px] lg:w-fit"
                @click="toggle"
                fluid
              >
                <template #default>
                  <div class="flex justify-between items-center gap-6">
                    <p>Exportar</p>
                    <ChevronDownIcon class="w-6 dark:fill-neutral-50" />
                  </div>
                </template>
              </Button>
              <Popover ref="exportFile">
                <div class="flex flex-col gap-4 p-4">
                  <Button
                    unstyled
                    v-for="item in items"
                    :key="item.label"
                    class="flex items-center gap-5 dark:text-neutral-50 py-1 text-neutral-950"
                    @click="(event) => item.command(event)"
                  >
                    <IconFormat :item="item" />
                  </Button>
                </div>
              </Popover>
            </div>
          </div>

          <div class="flex h-fit gap-5 items-center">
            <div
              class="w-1/2 h-fit px-10 overflow-y-hidden pb-12 max-md:pb-0 max-md:px-0 flex overflow-x-auto view-planogram"
            >
              <KeepAlive :include="keepAliveInclude">
                <component
                  :is="CurrentComponent"
                  ref="componentRef"
                  v-model:gondulas="gondulas"
                  class="trasnform max-md:scale-75 max-md:mx-0"
                />
              </KeepAlive>
            </div>
            <div class="h-full w-1/2">
              <Carousel :value="images">
                <template #item="slotProps">
                  <div
                    class="flex items-center justify-center w-full rounded-xl p-4 dark:bg-neutral-950"
                  >
                    <img
                      :src="slotProps.data"
                      alt=""
                      class="max-w-[500px] max-h-[500px] object-contain rounded-lg shadow-sm"
                    />
                  </div>
                </template>

                <template #empty>
                  <div class="text-center text-neutral-500">Imagem não encontrada</div>
                </template>
              </Carousel>
            </div>
          </div>

          <div class="w-full flex items-center justify-center gap-2 mt-8 lg:mt-16">
            <Button
              label="Recusar"
              icon="pi pi-times"
              iconPos="right"
              @click="rejectPlanogramVisible = true"
              class="!bg-danger-400 !border-none !rounded-full !text-neutral-50 !max-w-[210px] !text-sm !h-10 !px-5"
              :disabled="isWebjasper"
            />
            <Button
              label="Aprovar"
              icon="pi pi-check"
              iconPos="right"
              @click="() => handleValidatePlanogram()"
              class="!bg-success-500 !border-none !rounded-full !text-neutral-50 !max-w-[210px] !text-sm !h-10 !px-5"
              :disabled="isWebjasper"
            />
          </div>
        </div>
      </template>
    </Dialog>
  </div>
</template>
