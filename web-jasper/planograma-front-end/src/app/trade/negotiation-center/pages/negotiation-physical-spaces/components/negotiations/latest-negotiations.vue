<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed } from 'vue'

import { NegotiationTradeHooks } from '@/app/trade/negotiation-center/infra/negotiation-physical-spaces-service'
import AppLoading from '@/core/components/app-loading.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { useNegotiationPhysicalSpacesModals } from '@/core/stores/negotiation-physical-spaces-table'

import DataViewLine from '../../data-view-line.vue'
import NegotiationPhysicalSpacesStatus from './negotiation-phsyical-spaces-status.vue'

const { tradePoint, editNegotiation, editNegotiationId } = storeToRefs(
  useNegotiationPhysicalSpacesModals()
)

const tradeNegotiationsParams = computed(() => {
  return tradePoint.value.tradeId || 0
})

const { data: tradeNegotiations } =
  NegotiationTradeHooks.useGetNegotiatioByTradeId(tradeNegotiationsParams)

function handleEditNegotiation(negotiationId: number) {
  editNegotiationId.value = negotiationId
  editNegotiation.value = true
}

function handleGetSuppliers(suppliers: any) {
  return suppliers.group_1
    .map(({ name }: { name: string }) => {
      return name
    })
    .join(', ')
}
</script>

<template>
  <TabPanel value="1">
    <div v-if="!tradeNegotiations?.data.length" class="flex flex-col items-center mt-8 mb-5">
      <i
        class="pi pi-search-plus !text-5xl !border-neutral-500 border-2 p-8 rounded-full border-dashed"
      />
      <p class="text-lg font-bold text-neutral-600 mt-10">Sem Negociações Aplicadas</p>
      <p class="text-neutral-500 text-sm mt-4">
        No momento este ponto está sem negociações. Vá em Cadastrar Nova NegocIação adicione uma
        negocição.
      </p>
    </div>

    <div v-else>
      <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden">
        <DataTable
          :value="tradeNegotiations?.data"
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
              {{ handleGetSuppliers(data.supplier) }}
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
              {{ DateHelpers.isoToLocaleDateString(data.initial_trading_date) }} até
              {{ DateHelpers.isoToLocaleDateString(data.trading_end_date) }}
            </template>
          </Column>

          <Column
            body-class="!text-neutral-500 text-sm"
            sortable
            header="Status"
            class="sort-filter-store"
            header-class="store-header"
          >
            <template #body="{ data }"
              ><NegotiationPhysicalSpacesStatus :status="data.status"
            /></template>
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
      </div>
      <div
        class="flex flex-col mt-10 overflow-hidden rounded-sm 2lg:hidden bg-neutral-50 dark:bg-neutral-950 border border-neutral-200"
      >
        <DataView :value="tradeNegotiations?.data" data-key="id" class="rounded-t-xl">
          <template #list="lastNegotiations">
            <div class="flex flex-col">
              <div v-for="(item, index) in lastNegotiations.items" :key="index">
                <div class="px-4 py-3 border-t border-surface-200 dark:border-neutral-800">
                  <DataViewLine title="Fornecedor" :text="handleGetSuppliers(item.supplier)" />

                  <DataViewLine title="Data de Negociação">
                    {{ DateHelpers.isoToLocaleDateString(item.initial_trading_date) }} até
                    {{ DateHelpers.isoToLocaleDateString(item.trading_end_date) }}
                  </DataViewLine>

                  <DataViewLine title="Status">
                    <NegotiationPhysicalSpacesStatus :status="item.status" />
                  </DataViewLine>

                  <Button
                    class="w-full h-9 !text-neutral-800 !bg-neutral-200 !border-none"
                    rounded
                    label="Visualizar Negociação"
                    @click="() => handleEditNegotiation(item.id)"
                  />
                </div>
              </div>
            </div>
          </template>
        </DataView>
      </div>
    </div>
  </TabPanel>
</template>
