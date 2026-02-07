<script setup lang="tsx">
import { FlDocumentPercent } from '@kalimahapps/vue-icons'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useVueToPrint } from 'vue-to-print'

import AppLoading from '@/core/components/app-loading.vue'
import LogoIcon from '@/core/components/icons/logo-icon.vue'

import { ReportHooks } from '../../../model/hooks/execution-report-hooks'
import ExecutionCardDigital from './execution-card-digital.vue'
import ExecutionCardPhysical from './execution-card-physical.vue'

const route = useRoute()

const publicPageUrl = computed(() => route.params.publicPageUrl as string)
const type = computed(() => route.params.type as string)

const printRef = ref()

const { handlePrint } = useVueToPrint({
  content: () => printRef.value
})

const print = () => {
  handlePrint()
}

const { data: report, isLoading } = ReportHooks.tenant.useGetReportPublic(publicPageUrl)
</script>

<template>
  <div class="bg-neutral-100 dark:bg-neutral-900 flex min-h-dvh flex-col items-center w-full">
    <div v-if="isLoading">
      <AppLoading class="!w-[160px] !h-[160px] my-auto" />
    </div>
    <header
      class="h-[102px] w-full border-b border-b-neutral-200 bg-neutral-50 dark:bg-neutral-950 dark:border-b-neutral-800 px-6 flex items-center justify-between mb-10"
    >
      <LogoIcon class="h-[29px] max-md:h-[23px]" />
    </header>

    <div
      class="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 sm:gap-0 w-full max-w-[1200px] mb-10"
    >
      <div>
        <p class="text-neutral-600 dark:text-neutral-400 font-semibold text-[24px] sm:text-[32px]">
          Relatório de Execução
        </p>
      </div>
    </div>

    <div ref="printRef" class="w-full max-w-[1200px]">
      <div
        class="flex w-full h-[120px] justify-between items-center bg-neutral-50 dark:bg-neutral-950 rounded-xl px-8 mb-10"
      >
        <div class="flex items-center">
          <div
            class="bg-[#EE632E12] rounded-full w-[69px] h-[69px] min-w-[69px] flex items-center justify-center"
          >
            <FlDocumentPercent class="w-[35px] h-[35px] fill-orange-500 text-orange-500" />
          </div>
          <span class="text-2xl font-bold text-neutral-600 dark:text-neutral-400 mx-4">{{
            report?.operationalEfficiency
          }}</span>
          % Eficiencia Operacional
        </div>

        <div class="flex gap-4">
          <Button
            unstyled
            @click="print"
            class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
          >
            <template #default>
              <div class="flex items-center gap-6 text-neutral-950 dark:text-neutral-50">
                <p>Imprimir</p>
                <span class="pi pi-print" />
              </div>
            </template>
          </Button>
        </div>
      </div>

      <div v-if="type === 'physical_spaces'">
        <ExecutionCardPhysical
          v-for="(item, index) in report?.data"
          :key="index"
          :image-url="item?.image?.[0]"
          :store="item.store"
          :classification="item.classification"
          :supplier="item.supplier"
          :products="item.products"
          :status="item.status"
          :initial-assembly-date="item.initialAssemblyDate"
          :final-assembly-date="item.finalAssemblyDate"
        />
      </div>

      <div v-else>
        <ExecutionCardDigital
          v-for="(item, index) in report?.data"
          :key="index"
          :image-url="item?.image?.[0]"
          :store="item.store"
          :status="item.status"
          :classification="item.classification"
          :supplier="item.supplier"
          :initial-assembly-date="item.initialAssemblyDate"
          :final-assembly-date="item.finalAssemblyDate"
          :category="item.category"
        />
      </div>
    </div>
  </div>
</template>
