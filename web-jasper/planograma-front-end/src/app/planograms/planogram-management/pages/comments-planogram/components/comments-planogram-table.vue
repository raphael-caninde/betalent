<script setup lang="tsx">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import { useGetPlanogramComment } from '@/app/planograms/planogram-management/model/hooks/use-get-planogram-comment'
import type { CommentsSelectedOptions } from '@/app/planograms/planogram-management/model/models/planogram-comment'
import AppLoading from '@/core/components/app-loading.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetCompanyClient } from '@/core/model/hooks/use-get-company-client'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import IconFormat from '../../../../../../core/components/icon-format.vue'

const route = useRoute()
const queries = route.query
const queriesFormatted = useFormatQueries(queries) as CommentsSelectedOptions

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const companyId = computed(() => queriesFormatted?.companyId)

const { data: getCompany } = useGetCompanyClient(companyId)

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as CommentsSelectedOptions

  return { ...pagination, ...sort, search: debouncedSearch.value, ...queriesFormatted }
})

const { data: planogramComment, isLoading } = useGetPlanogramComment(params)

const rowClass = (index: number) => {
  return Number(index) % 2 === 0 ? 'bg-neutral-50' : 'bg-neutral-800 bg-neutral-200'
}

const exportParams = computed(() => {
  return {
    store_ids: queriesFormatted?.storeIds,
    planogram_ids: queriesFormatted?.planogramIds
  }
})

const { handleExport: exportCSV } = useExportTableData('csv', 'planogram_comments', exportParams)
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'manage_planograms', exportParams)

const exportPDFParams = computed(() => {
  return { paginate: false }
})

const enableFetchData = ref(false)

const { data: CommentExport, isFetched } = useGetPlanogramComment(exportPDFParams, enableFetchData)

const { handlePrint, componentRef } = useExportTablePDF(
  'Tabela de Comentários de Planogramas',
  enableFetchData,
  isFetched
)
const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX, handlePrint)

const tableCommentStructure: TableStructure = [
  { header: 'Loja', field: 'storeName', component: null, sort: 'storeName' },
  { header: 'Planograma', field: 'planogramName', component: null, sort: 'planogramName' },
  { header: 'Nome', field: 'name', component: null, sort: 'name' },
  { header: 'Telefone', field: 'phoneNumber', component: null, sort: 'phoneNumber' },
  { header: 'Email', field: 'email', component: null, sort: 'email' },
  { header: 'Empresa', field: 'companyName', component: null, sort: 'companyName' },
  { header: 'Comentário', field: 'comment', component: null, sort: 'comment' },
  { header: 'Data', field: 'createdAt', component: null, sort: 'createdAt' }
]
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-lg:hidden">
    <DataTable
      :value="planogramComment?.data"
      sortMode="single"
      size="large"
      scroll-height="600px"
      scrollable
      stripedRows
      :loading="isLoading"
      :rows="pagination.perPage"
      class="bg-neutral-50 dark:bg-neutral-950"
    >
      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4">
          <div class="flex gap-5">
            <IconField class="flex items-center">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600 max-w-[177px] min-w-[177px]"
              />
            </IconField>
          </div>
          <div class="flex gap-5 items-center">
            <Select
              v-model="pagination.perPage"
              :options="resultsPerPageFormatted"
              optionLabel="label"
              option-value="value"
              class="w-fit h-[38px] dark:!border-neutral-600"
            />
            <Button
              unstyled
              class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
              @click="toggle"
            >
              <template #default>
                <div class="flex items-center gap-6">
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
      </template>

      <template #loading>
        <div class="">
          <AppLoading class="!w-[200px] !h-[200px]" />
        </div>
      </template>

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8">
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhum planograma com este nome
        </div>
      </template>

      <Column
        body-class=" text-sm"
        sortable
        header="Loja"
        class="sort-store-name"
        :sort-field="() => customSort('store_name', 'sort-store-name', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center text-neutral-500">
            <img
              :src="getCompany?.data.image!"
              class="w-[40px] h-[40px] rounded-full"
              :alt="slotProps.data.storeName"
            />
            <p class="text-sm font-bold">{{ slotProps.data.storeName }}</p>
          </div>
        </template>
      </Column>

      <Column
        body-class="text-sm"
        sortable
        header="Planograma"
        class="sort-planogram-name"
        :sort-field="() => customSort('planogram_name', 'sort-planogram-name', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center text-neutral-500 px-5">
            <p class="text-sm font-bold">{{ slotProps.data.planogramName }}</p>
          </div>
        </template>
      </Column>

      <Column
        body-class="text-sm"
        sortable
        header="Nome"
        class="sort-name"
        :sort-field="() => customSort('name', 'sort-name', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center text-neutral-500">
            <p class="text-sm font-bold">{{ slotProps.data.name }}</p>
          </div>
        </template>
      </Column>

      <Column sortable header="Telefone">
        <template #body="slotProps">
          <div class="font-sm text-neutral-500">
            {{ slotProps.data.phoneNumber }}
          </div>
        </template>
      </Column>

      <Column header-class="" sortable header="Email">
        <template #body="slotProps">
          <div class="flex gap-4 items-center">
            <p class="text-sm font-normal !text-neutral-500">
              {{ slotProps.data.email }}
            </p>
          </div>
        </template>
      </Column>

      <Column field="empresa" header-class="" sortable header="Empresa">
        <template>
          <div class="flex gap-4 items-center">
            <p class="text-sm font-normal !text-neutral-500"></p>
          </div>
        </template>
      </Column>

      <Column header-class="" sortable header="Comentário">
        <template #body="slotProps">
          <div class="flex gap-4 items-center">
            <p class="text-sm font-normal !text-neutral-500">
              {{ slotProps.data.comment }}
            </p>
          </div>
        </template>
      </Column>

      <Column
        field="date"
        header-class=""
        sortable
        header="Data"
        class="sort-created-at"
        :sort-field="() => customSort('created_at', 'sort-created-at', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center">
            <p class="text-sm font-normal !text-neutral-500">
              {{ DateHelpers.isoToLocaleDateString(slotProps.data.createdAt) }}
            </p>
          </div>
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="planogramComment?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
  <div class="lg:hidden flex-col mt-10 overflow-hidden rounded-xl">
    <DataView :value="planogramComment?.data" data-key="id" :rows="pagination.perPage">
      <template #header>
        <div class="flex flex-col items-center justify-between gap-4 pt-2 pb-2">
          <IconField class="w-full flex items-center">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="search"
              placeholder="Pesquisar"
              fluid
              class="w-full h-9 !rounded-lg dark:!border-neutral-600"
            />
          </IconField>
          <Select
            v-model="pagination.perPage"
            :options="resultsPerPageFormatted"
            optionLabel="label"
            class="w-full h-[38px] dark:!border-neutral-600"
          />
          <Button
            unstyled
            class="w-full !rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
            @click="toggle"
          >
            <template #default>
              <div class="flex items-center justify-between">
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
                fluid
                @click="(event) => item.command(event)"
              >
                <IconFormat :item="item" />
              </Button>
            </div>
          </Popover>
        </div>
      </template>

      <template #list="slotProps">
        <div class="flex flex-col">
          <div
            v-for="(item, index) in slotProps.items"
            :key="index"
            class="px-4 py-3 border-t border-surface-200 dark:border-neutral-800"
            :class="rowClass(index)"
          >
            <div class="flex items-center gap-4 mb-2">
              <img
                :src="getCompany?.data.image!"
                class="w-[40px] h-[40px] rounded-full"
                :alt="item.storeName"
              />
              <p class="text-sm font-bold">{{ item.storeName }}</p>
            </div>

            <div class="flex justify-between mb-2">
              <p class="text-sm font-medium">Planograma</p>
              <p class="text-sm text-neutral-500">{{ item.planogramName }}</p>
            </div>

            <div class="flex justify-between mb-2">
              <p class="text-sm font-medium">Nome</p>
              <p class="text-sm text-neutral-500">{{ item.name }}</p>
            </div>

            <div class="flex justify-between mb-2">
              <p class="text-sm font-medium">Telefone</p>
              <p class="text-sm text-neutral-500">{{ item.phoneNumber }}</p>
            </div>

            <div class="flex justify-between mb-2">
              <p class="text-sm font-medium">Email</p>
              <p class="text-sm text-neutral-500">{{ item.email }}</p>
            </div>
            <div class="flex justify-between mb-2">
              <p class="text-sm font-medium">Empresa</p>
              <p class="text-sm text-neutral-500">{{}}</p>
            </div>
            <div class="flex justify-between mb-2">
              <p class="text-sm font-medium">Comentário</p>
              <p class="text-sm text-neutral-500">{{ item.comment }}</p>
            </div>
            <div class="flex justify-between mb-2">
              <p class="text-sm font-medium">Data</p>
              <p class="text-sm text-neutral-500">
                {{ DateHelpers.isoToLocaleDateString(item.createdAt) }}
              </p>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="planogramComment?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
  <div class="hidden">
    <ExportTablePdf
      ref="componentRef"
      :structure="tableCommentStructure"
      :data-table="CommentExport?.data"
    />
  </div>
</template>
<style lang="css">
.p-select {
  border-radius: 8px !important;
}
</style>
