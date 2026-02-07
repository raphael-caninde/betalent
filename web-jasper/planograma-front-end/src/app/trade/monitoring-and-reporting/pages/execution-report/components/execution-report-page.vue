<script setup lang="tsx">
import { FlDocumentPercent } from '@kalimahapps/vue-icons'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useVueToPrint } from 'vue-to-print'

import AppLoading from '@/core/components/app-loading.vue'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import { ReportHooks } from '../../../model/hooks/execution-report-hooks'
import type { ExecutionReportFilters } from '../../../model/models/report'
import ExecutionCardDigital from './execution-card-digital.vue'
import ExecutionCardPhysical from './execution-card-physical.vue'
import NotFoundNegotiation from './execution-report-not-found-negotiation.vue'
import SendEmailModal from './send-email-modal.vue'

const route = useRoute()

const printRef = ref()

const { handlePrint } = useVueToPrint({
  content: () => printRef.value
})

const print = () => {
  handlePrint()
}

const params = computed(() => {
  const queries = route.query
  const { companyId, storeId, negotiationType, category, supplier, statusReport, period } =
    useFormatQueries(queries) as ExecutionReportFilters

  return {
    companyId: companyId,
    storeId: storeId,
    negotiationType: negotiationType,
    category: category,
    supplier: supplier,
    statusReport: statusReport,
    period: period
  }
})

const { isTenant } = useVerifyUserGroup()
const { data: report, isError, isLoading } = ReportHooks.tenant.useGetReport(params, isTenant)

const { success: successToast, error } = useWebjasperToast()

const shareLink = ref('')

const prepareShareLink = () => {
  if (!report.value?.public_page_url) {
    error('Link de compartilhamento não disponível')
    return
  }

  const baseUrl = window.location.origin
  const path = encodeURIComponent(report.value?.public_page_url)
  shareLink.value = `${baseUrl}/relatorio-de-execucao/type/${params.value.negotiationType}/${path}`
  return shareLink.value
}

const copyLink = () => {
  const link = prepareShareLink()
  if (!link) return
  navigator.clipboard.writeText(link)
  successToast('Link copiado com sucesso', 'Link copiado!')
}

const showSendEmailModal = ref(false)
const notFoundNegotiationModal = ref(false)

const menu = ref()

const menuItems = ref([
  {
    label: 'Enviar por Email',
    icon: 'pi pi-envelope',
    command: () => {
      showSendEmailModal.value = true
    }
  },
  {
    label: 'Copiar Link',
    icon: 'pi pi-clone',
    command: () => {
      copyLink()
    }
  }
])

const toggleMenu = (event: Event) => {
  if (menu.value) {
    menu.value.toggle(event)
  }
}

watch(isError, () => {
  if (isError) {
    notFoundNegotiationModal.value = true
  }
})
</script>

<template>
  <div v-if="isLoading">
    <AppLoading class="!w-[160px] !h-[160px] my-auto" />
  </div>
  <div ref="printRef" v-else>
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
          @click="toggleMenu($event)"
          class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
          aria-haspopup="true"
          aria-controls="options_menu"
        >
          <template #default>
            <div class="flex items-center gap-6 text-neutral-950 dark:text-neutral-50">
              <p>Compartilhar</p>
              <span class="pi pi-chevron-down" />
            </div>
          </template>
        </Button>

        <Menu
          id="options_menu"
          ref="menu"
          :model="menuItems"
          :popup="true"
          class="w-[210px] whitespace-nowrap"
        />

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
    <div v-if="params.negotiationType === 'physical_spaces'">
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
  <SendEmailModal v-model:show-send-email-modal="showSendEmailModal" />
  <NotFoundNegotiation v-model:not-found-negotiation-modal="notFoundNegotiationModal" />
</template>
