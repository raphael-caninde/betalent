<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { computed, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import FiletypeCsv from '@/core/components/icons/filetype-csv.vue'
import FiletypeXls from '@/core/components/icons/filetype-xls.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramsMount } from '@/core/model/hooks/use-get-planograms-mount'
import useResetCreateGondolaVisualization from '@/core/model/hooks/use-reset-gondola-visualization'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'

import IconFormat from '../../../../../../core/components/icon-format.vue'
import { useFixtureComponent } from '../../../model/hooks/use-get-fixture-component'
import type { CheckExecutionSelectedOptions } from '../../../model/models/check-execution'

const route = useRoute()

const planogramId = defineModel<number>('planogramId')
const params = computed(() => {
  const queries = route.query

  const { companyId } = useFormatQueries(queries) as CheckExecutionSelectedOptions

  return { planogramId: planogramId.value, companyId }
})
const { data: gondulas } = useGetPlanogramsMount(params)

const viewPlanogramVisible = defineModel<boolean>('viewPlanogramVisible')

const activeZoom = ref()
const exportFile = ref()

const items = [
  {
    label: 'PDF',
    icon: 'pi pi-print',
    command: (event: Event) => {
      toggle(event)
    }
  },
  {
    label: 'Excel',
    iconComponent: FiletypeXls,
    command: (event: Event) => {
      toggle(event)
    }
  },
  {
    label: 'CSV',
    iconComponent: FiletypeCsv,
    command: (event: Event) => {
      toggle(event)
    }
  }
]
const toggle = (event: Event) => {
  exportFile.value.toggle(event)
}

onUnmounted(() => {
  planogramId.value = -1
  useResetCreateGondolaVisualization()
})

const { isZoomActive } = storeToRefs(useGondolaVisualizationStore())

const { CurrentComponent, keepAliveInclude } = useFixtureComponent(
  computed(() => gondulas.value?.fixtureType)
)
</script>

<template>
  <Dialog
    v-model:visible="viewPlanogramVisible"
    header="VISUALIZAR PLANOGRAMA"
    modal
    class="!max-h-[95dvh] w-[90dvw] !rounded-lg dark:!bg-neutral-950"
  >
    <template #default>
      <div class="h-fit py-12">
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
                  <ChevronDownIcon class="w-6 fill-neutral-950 dark:fill-neutral-50" />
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

          <div class="flex gap-2 lg:hidden">
            <p>Zoom</p>
            <ToggleSwitch v-model="activeZoom" />
          </div>
        </div>

        <div
          class="w-full h-fit px-10 overflow-x-auto overflow-y-hidden pb-12 max-md:pb-0 max-md:px-0 flex"
        >
          <KeepAlive :include="keepAliveInclude">
            <component
              :is="CurrentComponent"
              ref="componentRef"
              v-model:gondulas="gondulas"
              :activeZoom="activeZoom"
              class="trasnform max-md:scale-75 max-md:mx-0"
            />
          </KeepAlive>
        </div>
      </div>
    </template>
  </Dialog>
</template>
