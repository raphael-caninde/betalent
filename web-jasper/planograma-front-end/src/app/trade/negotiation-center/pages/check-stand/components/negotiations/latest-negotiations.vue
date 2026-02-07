<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { CheckStandHooks } from '@/app/trade/negotiation-center/infra/check-stand-service'
import AppLoading from '@/core/components/app-loading.vue'
import StatusComponent from '@/core/components/table-component/components/status-component.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { useCheckStandStore } from '@/core/stores/check-stand-store'

const { shelfId, miniShelfId, editNegotiation, editNegotiationId } =
  storeToRefs(useCheckStandStore())

const params = computed(() => {
  return {
    shelf_id: shelfId.value,
    mini_shelf_id: miniShelfId.value
  }
})

const { data: checkStandNegotiations } = CheckStandHooks.useGetNegotiations(params)

function handleEditNegotiation(negotiationId: number) {
  editNegotiationId.value = negotiationId
  editNegotiation.value = true
}
</script>

<template>
  <TabPanel value="1">
    <div v-if="!checkStandNegotiations?.data.length" class="flex flex-col items-center mt-8 mb-5">
      <i
        class="pi pi-search-plus !text-5xl !border-neutral-500 border-2 p-8 rounded-full border-dashed"
      />
      <p class="text-lg font-bold text-neutral-600 mt-10">Sem Negociações Aplicadas</p>
      <p class="text-neutral-500 text-sm mt-4">
        No momento este ponto está sem negociações. Vá em Cadastrar Nova NegocIação adicione uma
        negocição.
      </p>
    </div>

    <DataTable
      v-else
      :value="checkStandNegotiations?.data"
      sortMode="single"
      size="large"
      scrollHeight="600px"
      scrollable
    >
      <template #loading>
        <div class="">
          <AppLoading class="!w-[200px] !h-[200px]" />
        </div>
      </template>

      <Column
        body-class="!text-neutral-500 text-sm"
        sortable
        header="Fornecedor"
        class="sort-filter-store"
        header-class="store-header"
      >
        <template #body="{ data }">
          {{ JSON.parse(data?.suppliers).group_1[0]?.name }}...
        </template>
      </Column>

      <Column
        body-class="!text-neutral-500 text-sm"
        sortable
        header="Data da Vigência"
        class="sort-filter-store"
        header-class="store-header"
      >
        <template #body="{ data }">
          {{ DateHelpers.isoToLocaleDateString(data.start_negotiation_date) }} até
          {{ DateHelpers.isoToLocaleDateString(data.end_negotiation_date) }}
        </template>
      </Column>

      <Column
        body-class="!text-neutral-500 text-sm"
        sortable
        header="Status"
        class="sort-filter-store"
        header-class="store-header"
      >
        <template #body="{ data }"><StatusComponent v-model="data.status" /></template>
      </Column>

      <Column
        body-class="!text-neutral-500 text-sm"
        class="sort-filter-store"
        header-class="store-header"
      >
        <template #body="{ data }"
          ><Button
            unstyled
            icon="pi pi-angle-right border p-3 rounded-lg"
            @click="() => handleEditNegotiation(data.id)"
        /></template>
      </Column>
    </DataTable>
  </TabPanel>
</template>
