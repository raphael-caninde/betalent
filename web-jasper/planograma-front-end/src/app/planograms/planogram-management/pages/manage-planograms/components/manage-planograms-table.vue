<script setup lang="tsx">
import { useConfirm } from 'primevue/useconfirm'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import { useGetListManagePlanograms } from '@/app/planograms/planogram-management/model/hooks/use-get-manage-planograms'
import { useManagePlanogramsChangeStatus } from '@/app/planograms/planogram-management/model/hooks/use-manage-planograms-change-status'
import { useManagePlanogramsDelete } from '@/app/planograms/planogram-management/model/hooks/use-manage-planograms-delete'
import type {
  ManagePlanogramFilters,
  ManagePlanogramsChangeStatusParams
} from '@/app/planograms/planogram-management/model/models/manage-planograms'
import AppLoading from '@/core/components/app-loading.vue'
import IconFormat from '@/core/components/icon-format.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'

import ManagePlanogramsRenameForm from './manage-planograms-rename-form.vue'

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const confirm = useConfirm()

const { mutateAsync: managePlanogramsDelete } = useManagePlanogramsDelete()

const { mutateAsync: managePlanogramsChangeStatus } = useManagePlanogramsChangeStatus()
const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const { companyId, storeIds } = useFormatQueries(queries) as ManagePlanogramFilters

  return {
    ...pagination,
    ...sort,
    tenantId: companyId,
    storeIds: storeIds,
    search: debouncedSearch.value
  }
})

const { data: planograms, isFetching: isFetchingPlanograms } = useGetListManagePlanograms(params)

const isVisibleManagePlanogramForm = ref<true | false>(false)

const renamePlanogramFormParams = ref<{
  planogramId: number
  tenantId: number
}>({
  planogramId: -1,
  tenantId: -1
})

function showDialogueRenamePlanogramForm(planogramId: number, tenantId: number) {
  isVisibleManagePlanogramForm.value = !isVisibleManagePlanogramForm.value
  renamePlanogramFormParams.value = { planogramId, tenantId }
}

function handleChangeStatus({
  planogramId,
  tenantId,
  storeName,
  active
}: ManagePlanogramsChangeStatusParams) {
  const invertActive = active ^ 1
  const message = invertActive === 1 ? 'ativar' : 'desativar'
  confirm.require({
    header: `Deseja ${message} este planograma?`,
    message: `Você tem certeza que deseja ${message} este planograma?`,
    icon: 'pi pi-exclamation-circle',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-28 !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: `${message}`,
      class: `!rounded-full !py-3 !px-3 !w-28 ${invertActive === 0 ? '!bg-red-500' : '!bg-success-500'} !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500`
    },
    accept: () => {
      managePlanogramsChangeStatus({ planogramId, tenantId, storeName, active: invertActive })
    }
  })
}

function handleDeleteConfirm(planogramId: number, tenantId: number, storeName: string) {
  confirm.require({
    header: 'Deseja excluir este planograma?',
    message: 'Você tem certeza que deseja excluir este planograma?',
    icon: 'pi pi-exclamation-circle',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-28 !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Excluir',
      class:
        '!rounded-full !py-3 !px-3 !w-28 !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },
    accept: () => {
      managePlanogramsDelete({ planogramId, tenantId: tenantId, storeName })
    }
  })
}

const exportParams = computed(() => {
  const queries = route.query
  const { companyId, storeIds } = useFormatQueries(queries) as ManagePlanogramFilters

  return {
    company_id: companyId,
    store_ids: storeIds
  }
})

const { handleExport: exportCSV } = useExportTableData('csv', 'manage_planograms', exportParams)
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'manage_planograms', exportParams)

const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX)
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden">
    <ConfirmDialog
      pt:icon:class="!text-danger-500 !text-2xl"
      pt:title:class="!text-base "
      pt:footer:class="flex flex-1 !items-end "
      class="!rounded-xl w-[30rem] h-60"
    />
    <ManagePlanogramsRenameForm
      v-model:is-visible-dialog="isVisibleManagePlanogramForm"
      v-model:form-params="renamePlanogramFormParams"
    />
    <DataTable
      :value="planograms?.data"
      sortMode="single"
      size="large"
      scroll-height="600px"
      scrollable
      :loading="isFetchingPlanograms"
    >
      <template #loading>
        <div class="">
          <AppLoading class="!w-[200px] !h-[200px]" />
        </div>
      </template>

      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4">
          <div class="flex gap-5">
            <IconField class="flex items-center">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                :value="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600"
                id="searchInput"
              />
            </IconField>
          </div>

          <div class="flex items-center gap-5">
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
                  class="flex items-center gap-5 py-1 dark:text-neutral-50 text-neutral-950"
                  @click="(event) => item.command(event)"
                >
                  <IconFormat :item="item" />
                </Button>
              </div>
            </Popover>
          </div>
        </div>
      </template>

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8">
          <SearchPlus class="fill-yellow-50" /> Não foi encontrado nenhuma solicitação com este nome
        </div>
      </template>

      <Column field="tenantName" body-class="!text-neutral-500 text-sm" header="Empresa" />

      <Column field="storeName" body-class="!text-neutral-500 text-sm" header="Loja"> </Column>

      <Column
        field="name"
        body-class="!text-neutral-500 text-sm text-nowrap"
        sortable
        header="Planograma"
        class="sort-filter-planogram"
        :sort-field="() => customSort('name', 'sort-filter-planogram', sort)"
      />
      <Column
        field="createdAt"
        body-class="!text-neutral-500 text-sm text-nowrap"
        sortable
        header="Data"
        class="sort-filter-created-at"
        :sort-field="() => customSort('created_at', 'sort-filter-created-at', sort)"
      >
        <template #body="slotProps">
          {{ DateHelpers.isoToLocaleDateString(slotProps.data.createdAt) }}
        </template></Column
      >

      <Column
        field="active"
        body-class="!text-neutral-500 text-sm text-nowrap"
        sortable
        header="Status"
        class="sort-filter-active text-nowrap"
        :sort-field="() => customSort('active', 'sort-filter-active', sort)"
      >
        <template #body="slotProps">
          <div class="flex w-32 justify-between items-center gap-2">
            <p class="text-nowrap">{{ slotProps.data.active === 1 ? 'Ativado' : 'Desativado' }}</p>
            <ToggleSwitch
              @change="
                handleChangeStatus({
                  planogramId: slotProps.data.id,
                  tenantId: slotProps.data.tenantId,
                  storeName: slotProps.data.storeName,
                  active: slotProps.data.active
                })
              "
              :model-value="slotProps.data.active === 1"
            />
          </div> </template
      ></Column>
      <Column field="rename" body-class="!text-neutral-500 text-sm text-center " header="Renomear">
        <template #body="slotProps">
          <div class="pl-5">
            <Button
              @click="showDialogueRenamePlanogramForm(slotProps.data.id, slotProps.data.tenantId)"
              unstyled
              class="border-[1px] rounded-xl border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-950"
            >
              <i class="pi pi-pencil p-3" style="font-size: 1.375rem"></i>
            </Button></div></template
      ></Column>
      <Column field="delete" body-class="!text-neutral-500 text-sm " header="Excluir">
        <template #body="slotProps">
          <div class="pl-1">
            <!-- todo: precisa do tenantId e storeName dinâmico -->
            <Button
              @click="
                handleDeleteConfirm(
                  slotProps.data.id,
                  slotProps.data.tenantId,
                  slotProps.data.storeName
                )
              "
              unstyled
              class="border-[1px] rounded-xl border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-950"
            >
              <i class="pi pi-trash p-3" style="font-size: 1.375rem"></i>
            </Button></div></template
      ></Column>
    </DataTable>
    <Paginator
      :total-records="planograms?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    >
      <template #start>
        <div class="h-16 relative">
          <p class="absolute absolute-y-center left-10 text-nowrap font-medium">
            Total de Itens: {{ planograms?.meta?.total }}
          </p>
        </div>
      </template>

      <template #end />
    </Paginator>
  </div>
  <div
    class="flex flex-col mt-10 overflow-hidden rounded-xl 2lg:hidden bg-neutral-50 dark:bg-neutral-950"
  >
    <DataView unstyled :value="planograms?.data" data-key="id" class="rounded-t-xl">
      <template #header>
        <div class="flex flex-col items-center justify-between gap-5 p-5 mb-2 rounded-xl">
          <IconField class="flex items-center w-full">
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
            option-value="value"
            class="w-full h-[38px] dark:!border-neutral-600"
          />
        </div>
      </template>

      <template #list="planograms">
        <div class="flex flex-col">
          <div v-for="(item, index) in planograms.items" :key="index">
            <div class="px-4 py-3 border-t border-surface-200 dark:border-neutral-800">
              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Empresa</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.tenantName }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Loja</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.storeName }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Planograma</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.name }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Data</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ DateHelpers.isoToLocaleDateString(item.createdAt) }}
                </div>
              </div>

              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Status</p>
                <div
                  class="flex items-center justify-end gap-4 w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.active === 1 ? 'Ativado' : 'Desativado' }}
                  <ToggleSwitch
                    @change="
                      handleChangeStatus({
                        planogramId: item.id,
                        tenantId: item.tenantId,
                        storeName: item.storeName,
                        active: item.active
                      })
                    "
                    :model-value="item.active === 1"
                  />
                </div>
              </div>
              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Renomear</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <Button
                    @click="showDialogueRenamePlanogramForm(item.id, item.tenantId)"
                    unstyled
                    class="border-[1px] rounded-xl border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-950"
                  >
                    <i class="pi pi-pencil p-3" style="font-size: 1.375rem"></i>
                  </Button>
                </div>
              </div>
              <div
                class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
              >
                <p class="font-medium content-center">Excluir</p>
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  <Button
                    @click="handleDeleteConfirm(item.id, item.tenantId, item.storeName)"
                    unstyled
                    class="border-[1px] rounded-xl border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-950"
                  >
                    <i class="pi pi-trash p-3" style="font-size: 1.375rem"></i>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>

    <Paginator
      :total-records="planograms?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    >
      <template #start>
        <div class="h-16 relative">
          <p class="absolute absolute-y-center left-10 text-nowrap font-medium">
            Total de Itens: {{ planograms?.meta?.total }}
          </p>
        </div>
      </template>

      <template #end />
    </Paginator>
  </div>
</template>
