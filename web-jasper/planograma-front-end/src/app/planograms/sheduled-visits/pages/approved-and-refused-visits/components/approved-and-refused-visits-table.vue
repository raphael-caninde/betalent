<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import CurrencyComponent from '@/core/components/table-component/components/currency-component.vue'
import DateFormattedComponent from '@/core/components/table-component/components/date-formatted-component.vue'
import DateTimeFormattedComponent from '@/core/components/table-component/components/date-time-formatted-component.vue'
import StoreComponent from '@/core/components/table-component/components/store-component.vue'
import TableComponent from '@/core/components/table-component/table-component.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import type { TableStructure } from '@/core/model/models/table-component'
import { ApprovedAndRefusedVisitsHooksFactory } from '@/infra/hooks/HTTP/planograms/scheduled-visits/approved-and-refused-visits-hooks'

import type { ApprovedAndRefusedFilter } from '../../../../../../infra/models/planogram/scheduled-visits/approved-and-refused-visits-models'
import ApprovedAndRefusedVisitsTermsAndConditions from './approved-and-refused-visits-terms-and-conditions.vue'
import TableGenerateLinkComponent from './table-generate-link-component.vue'
import TableStatusComponent from './table-status-component.vue'

const { isWebjasper } = useVerifyUserGroup()

const { pagination, sort, debouncedSearch, rowIndex } = useTableSettings()

const { useGetAllApprovedAndRefusedVisits } = ApprovedAndRefusedVisitsHooksFactory()

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const { planogramIds, storeIds } = useFormatQueries(queries) as ApprovedAndRefusedFilter

  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value,
    tenantPlanogramIds: planogramIds,
    tenantStoreIds: storeIds
  }
})

const { data: approvedAndRefusedVisits } = useGetAllApprovedAndRefusedVisits(params)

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
  },
  {
    header: 'Valor Hora',
    field: 'hourRate',
    component: CurrencyComponent
  },
  {
    header: 'Valor Total',
    field: 'total',
    component: CurrencyComponent
  },
  {
    header: 'Agência',
    field: 'agencyName',
    component: null,
    componentAction: () => {}
  },
  {
    header: 'Situação',
    field: '',
    component: TableStatusComponent,
    componentAction: () => {}
  }
]

const tableStrucutreWebjasper: TableStructure = [
  ...tableStructureTenant,
  { header: 'Respondido em', field: 'accepedAt', component: DateTimeFormattedComponent, sort: '' },
  {
    header: 'Gerar Link',
    field: '',
    component: TableGenerateLinkComponent,
    sort: '',
    componentAction: () => {}
  }
]
</script>

<template>
  <TableComponent
    :data-table="approvedAndRefusedVisits?.data"
    :table-structure="isWebjasper ? tableStrucutreWebjasper : tableStructureTenant"
    v-model:pagination="pagination"
    v-model:rowIndex="rowIndex"
    v-model:search="debouncedSearch"
    :total="approvedAndRefusedVisits?.meta.total"
    :sort="sort"
  />

  <ConfirmDialog>
    <template #message="slotProps">
      <div class="flex gap-4 fill-danger-500 max-w-[480px] items-center">
        <i class="!text-[24px] pi pi-info-circle text-red-500" />
        <p>{{ slotProps?.message?.message }}</p>
      </div>
    </template>
  </ConfirmDialog>

  <ApprovedAndRefusedVisitsTermsAndConditions />
</template>
