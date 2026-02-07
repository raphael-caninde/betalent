<script setup lang="tsx">
import { useConfirm } from 'primevue/useconfirm'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import TableSendEmailComponent from '@/app/planograms/sheduled-visits/pages/requested-visits/components/table-send-email-component.vue'
import DateFormattedComponent from '@/core/components/table-component/components/date-formatted-component.vue'
import DateTimeFormattedComponent from '@/core/components/table-component/components/date-time-formatted-component.vue'
import StoreComponent from '@/core/components/table-component/components/store-component.vue'
import TableComponent from '@/core/components/table-component/table-component.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import type { TableStructure } from '@/core/model/models/table-component'
import { RequestedVisitsHooksFactory } from '@/infra/hooks/HTTP/planograms/scheduled-visits/requested-visits-hooks'
import type {
  BudgetEmail,
  RequestedVisitsAdmin,
  RequestedVisitsFilter,
  RequestedVisitsParams
} from '@/infra/models/planogram/scheduled-visits/requested-visits-models'

import TableInputHourRateComponent from './table-input-hour-rate-component.vue'
import TableSelectAgencyComponent from './table-select-agency-component.vue'
import TableSendBudgetComponent from './table-send-budget-component.vue'

const { pagination, sort, debouncedSearch, rowIndex } = useTableSettings()

const { isWebjasper } = useVerifyUserGroup()

const route = useRoute()

const params = computed<RequestedVisitsParams>(() => {
  const queries = route.query
  const { planogramIds, storeIds } = useFormatQueries(queries) as RequestedVisitsFilter

  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value,
    tenantPlanogramIds: planogramIds,
    tenantStoreIds: storeIds
  }
})

const { useGetAllRequestedVisits, useSendAgencyEmail, useSendBudgetEmail } =
  RequestedVisitsHooksFactory()

const { data: requestedVisits } = useGetAllRequestedVisits(params)

const { mutateAsync: sendAgencyEmail } = useSendAgencyEmail()
const { mutate: sendBudgetEmail } = useSendBudgetEmail()

const confirm = useConfirm()

const requestedVisitsRef = ref<RequestedVisitsAdmin[]>()

watch(
  requestedVisits,
  () => {
    requestedVisitsRef.value = requestedVisits.value?.data.map(({ ...rest }) => {
      return { ...rest }
    })
  },
  { deep: true }
)

onMounted(() => {
  requestedVisitsRef.value = requestedVisits.value?.data.map(({ ...rest }) => {
    return { ...rest }
  })
})

function confirmSendEmail(data: RequestedVisitsAdmin) {
  confirm.require({
    message:
      'Você tem certeza que deseja enviar o meail de solicitação de orçamento para as emrpesas?',
    header: 'Enviar Email',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-[140px] !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Sim, Enviar',
      class:
        '!rounded-full !py-3 !px-3 !w-[140px] !bg-success-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },

    accept: async () => {
      await sendAgencyEmail(Number(data.id))
    }
  })
}

function confirmSendBudget(budgetEmail: BudgetEmail) {
  confirm.require({
    message: 'Você tem certeza que deseja enviar o orçamento para a loja?',
    header: 'Enviar Orçamento',
    icon: 'pi pi-exclamation-triangle',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-[140px] !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Sim, Enviar',
      class:
        '!rounded-full !py-3 !px-3 !w-[140px] !bg-success-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },

    accept: () => {
      sendBudgetEmail(budgetEmail)
    }
  })
}

const tableStructureTenant: TableStructure = [
  { header: 'Empresa', field: 'tenantName', component: null, sort: 'tenant_id' },
  { header: 'Loja', field: 'storeName', component: StoreComponent, sort: 'tenant_store_id' },
  { header: 'Planograma', field: 'planogramName', component: null, sort: 'tenant_planogram_id' },
  { header: 'Endereço', field: 'completeAddress', component: null, sort: 'complete_address' },
  {
    header: 'Responsável',
    field: 'responsiblePerson',
    component: null,
    sort: 'responsible_person'
  },
  { header: 'Telefone', field: 'phone', component: null, sort: 'phone' },
  {
    header: 'Agendamento',
    field: 'scheduledDatetime',
    component: DateTimeFormattedComponent,
    sort: 'scheduled_datetime'
  },
  {
    header: 'Tempo Previsto',
    field: 'estimatedExecutionTime',
    component: null,
    sort: 'estimated_execution_time'
  },
  {
    header: 'Solicitado em',
    field: 'createdAt',
    component: DateFormattedComponent,
    sort: 'created_at'
  }
]

const tableStrucutreWebjasper: TableStructure = [
  ...tableStructureTenant,
  {
    header: 'Valor Hora',
    field: 'hourRate',
    component: TableInputHourRateComponent,
    componentAction: () => {}
  },
  {
    header: 'Agência',
    field: 'agencyName',
    component: TableSelectAgencyComponent,
    componentAction: () => {}
  },
  {
    header: 'Enviar Email',
    field: '',
    component: TableSendEmailComponent,
    componentAction: confirmSendEmail
  },
  {
    header: 'Enviar Orçamento',
    field: '',
    component: TableSendBudgetComponent,
    componentAction: confirmSendBudget
  }
]
</script>

<template>
  <ConfirmDialog>
    <template #message="slotProps">
      <div class="flex gap-4 fill-danger-500 max-w-[480px] items-center">
        <i class="!text-[24px] pi pi-info-circle text-red-500" />
        <p>{{ slotProps.message.message }}</p>
      </div>
    </template>
  </ConfirmDialog>

  <TableComponent
    :data-table="requestedVisitsRef"
    :table-structure="isWebjasper ? tableStrucutreWebjasper : tableStructureTenant"
    v-model:pagination="pagination"
    v-model:rowIndex="rowIndex"
    v-model:search="debouncedSearch"
    :total="requestedVisits?.meta.total"
    :sort="sort"
  />
</template>
