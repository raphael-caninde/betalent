<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import TemplatePdfContract from '@/assets/images/template-pdf-contract.png'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useContractManagementModals } from '@/core/stores/contract-management-store'

import { ContractHooks } from '../../../model/hooks/contracts-management-hooks'
import type { Contract, TradeContractFilters } from '../../../model/models/contracts-management'
import ContractsDeleteModal from './contracts-delete-modal.vue'
import ContractsManagmentsStatusComponent from './contracts-managments-status-component.vue'
import SendToSignatureModal from './send-to-signature-modal.vue'

const { deleteContractModal, selectedContractId } = storeToRefs(useContractManagementModals())
const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const { handleExport: exportCSV } = useExportTableData('csv', 'contracts')
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'contracts')

const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX)

const route = useRoute()
const router = useRouter()

const params = computed(() => {
  const queries = route.query
  const {
    contractStatus: status,
    contractType,
    rangePeriod: period,
    negotiationType
  } = useFormatQueries(queries) as TradeContractFilters

  const type = contractType || ['pdf', 'text']

  return {
    ...pagination,
    search: debouncedSearch.value,
    type,
    status,
    period,
    negotiationType,
    ...sort
  }
})

const viewMode = ref<string>('table')
const isContractPdf = ref(false)
const sendToSignatureModal = ref(false)

const { data: contract } = ContractHooks.tenant.useGetContract(params)
const url = ref()
const menu = ref()
const menuItems = ref([
  {
    label: 'Visualizar Contrato',
    icon: 'pi pi-pencil',
    command: () => {
      window.open(url.value, '_blank')
    },
    visible: computed(() => {
      return isContractPdf.value
    })
  },
  {
    label: 'Enviar p/ Assinatura',
    icon: 'pi pi-pencil',
    command: () => {
      handleSendToSignature()
    }
  },
  {
    label: 'Editar',
    icon: 'pi pi-pencil',
    command: () => {
      router.push(`/trade/contrato/${selectedContractId.value}`)
    },
    visible: computed(() => {
      return !isContractPdf.value
    })
  },
  {
    label: 'Excluir',
    icon: 'pi pi-trash',
    command: () => {
      deleteContractModal.value = true
    }
  },
  {
    label: 'Histórico',
    icon: 'pi pi-pencil',
    command: () => {},
    visible: false
  },
  {
    label: 'Controle de Permissões',
    icon: 'pi pi-pencil',
    command: () => {},
    visible: false
  }
])

const toggleMenu = (event: Event, contract: Contract) => {
  selectedContractId.value = contract.id
  isContractPdf.value = contract.type === 'pdf'
  url.value = contract.fileUrl
  menu?.value?.toggle(event)
}

function handleSendToSignature(id?: number) {
  if (id) selectedContractId.value = id
  sendToSignatureModal.value = true
}
</script>

<template>
  <div class="view-container">
    <div
      v-if="viewMode === 'table'"
      class="flex flex-col mt-10 overflow-hidden rounded-xl max-lg:hidden"
    >
      <DataTable
        :value="contract?.data"
        sortMode="single"
        size="large"
        scroll-height="600px"
        scrollable
        stripedRows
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
                  :value="search"
                  placeholder="Pesquisar"
                  class="h-9 !rounded-lg dark:!border-neutral-600 max-w-[177px] min-w-[177px]"
                  id="searchInput"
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
                    <ChevronDownIcon class="w-6 fill-neutral-50" />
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
                    <component
                      v-if="item.iconComponent"
                      :is="item.iconComponent"
                      class="w-8 h-8 fill-neutral-950 dark:fill-neutral-50"
                    />
                    <span v-else :class="item.icon" class="!text-[28px]" />
                    <p class="font-medium text-base">{{ item.label }}</p>
                  </Button>
                </div>
              </Popover>
              <div
                class="flex items-center gap-2 border border-neutral-200 dark:border-neutral-600 rounded-lg p-1"
              >
                <Button
                  icon="pi pi-list"
                  class="p-button-text p-button-sm"
                  @click="viewMode = 'table'"
                  v-tooltip.top="'Visualização em lista'"
                />
                <Button
                  icon="pi pi-microsoft"
                  class="p-button-text p-button-sm !text-neutral-500"
                  @click="viewMode = 'cards'"
                  v-tooltip.top="'Visualização em cards'"
                />
              </div>
            </div>
          </div>
        </template>

        <Column
          field="id"
          body-class="text-sm"
          sortable
          header="ID do Contrato"
          class="sort-id whitespace-nowrap"
          :sort-field="() => customSort('id', 'sort-id', sort)"
        >
          <template #body="slotProps">
            <span v-if="slotProps.data.id">
              {{ slotProps.data.id }}
            </span>
            <span v-else>-</span>
          </template>
        </Column>

        <Column
          body-class="text-sm"
          sortable
          header="Título do Contrato"
          class="sort-name font-semibold whitespace-nowrap"
          field="name"
          :sort-field="() => customSort('name', 'sort-name', sort)"
        />

        <Column
          body-class="text-sm text-neutral-500"
          sortable
          header="Data de Criação"
          class="sort-createdAt text-neutral-500 whitespace-nowrap"
          field="createdAt"
          :sort-field="() => customSort('createdAt', 'sort-createdAt', sort)"
        >
          <template #body="slotProps">
            <span v-if="slotProps.data.createdAt">
              {{ DateHelpers.isoToLocaleDateString(slotProps.data.createdAt) }}
            </span>
            <span v-else>-</span>
          </template>
        </Column>

        <Column
          body-class="text-sm"
          sortable
          header="Status"
          class="sort-status"
          field="status"
          :sort-field="() => customSort('status', 'sort-status', sort)"
        >
          <template #body="slotProps">
            <ContractsManagmentsStatusComponent
              v-model:status="slotProps.data.status"
              type="table"
            />
          </template>
        </Column>

        <Column
          body-class="text-sm  text-neutral-500"
          sortable
          header="Última Atualização"
          class="sort-updatedAt text-neutral-500 whitespace-nowrap"
          field="updatedAt"
          :sort-field="() => customSort('updatedAt', 'sort-updatedAt', sort)"
        >
          <template #body="slotProps">
            <span v-if="slotProps.data.updatedAt">
              {{ DateHelpers.isoToLocaleDateString(slotProps.data.updatedAt) }}
            </span>
            <span v-else>-</span>
          </template>
        </Column>

        <Column
          body-class="text-sm text-neutral-500"
          sortable
          header="Responsável"
          class="sort-buyer text-neutral-500"
          field="buyer"
          :sort-field="() => customSort('buyer', 'sort-buyer', sort)"
        >
          <template #body="slotProps">
            <span v-if="slotProps.data.buyer">
              {{ slotProps.data.buyer }}
            </span>
            <span v-else>-</span>
          </template>
        </Column>

        <Column
          body-class="text-sm text-neutral-500"
          header="Enviar p/ Assinatura"
          class="text-neutral-500 whitespace-nowrap"
        >
          <template #body="slotProps">
            <Button
              rounded
              :disabled="slotProps.data.status !== 'not_sent'"
              class="w-[120px] h-9 disabled:border-none disabled:bg-neutral-300 disabled:text-neutral-600 disabled:dark:text-neutral-600 disabled:dark:bg-neutral-800"
              @click="() => handleSendToSignature(slotProps.data.id)"
              label="Enviar"
            />
          </template>
        </Column>

        <Column body-class="!text-neutral-500 text-sm">
          <template #body="slotProps">
            <div class="flex justify-between items-center gap-2">
              <Button
                icon="pi pi-ellipsis-v"
                class="p-button-text p-button-rounded"
                @click="(event) => toggleMenu(event, slotProps.data)"
                aria-haspopup="true"
                aria-controls="options_menu"
              />

              <Menu
                id="options_menu"
                ref="menu"
                :model="menuItems as any"
                :popup="true"
                class="w-[300px]"
              />
            </div>
          </template>
        </Column>
      </DataTable>
      <Paginator
        :total-records="contract?.meta.total"
        :rows="pagination.perPage"
        v-on:page="
          (pageState) => {
            pagination.page = pageState.page + 1
          }
        "
        v-model:first="rowIndex"
      />
    </div>

    <div v-else class="flex flex-col mt-10 overflow-hidden rounded-xl sm:mt-6 md:mt-8 lg:mt-10">
      <DataView :value="contract?.data" data-key="id">
        <template #header>
          <div
            class="flex flex-col justify-between gap-5 pt-4 sm:flex-row sm:items-center sm:gap-2 sm:p-4"
          >
            <div class="flex gap-5">
              <IconField class="flex items-center w-full">
                <InputIcon class="pi pi-search" />
                <InputText
                  v-model="search"
                  :value="search"
                  placeholder="Pesquisar"
                  class="h-9 !rounded-lg dark:!border-neutral-600 sm:max-w-[177px] sm:min-w-[177px] w-full"
                  id="searchInput"
                />
              </IconField>
            </div>

            <div class="flex flex-col sm:flex-row gap-5 sm:items-center">
              <Select
                v-model="pagination.perPage"
                :options="resultsPerPageFormatted"
                optionLabel="label"
                option-value="value"
                class="w-full h-[38px] dark:!border-neutral-600"
              />

              <Button
                unstyled
                class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
                @click="toggle"
              >
                <template #default>
                  <div class="flex items-center gap-6 justify-between">
                    <p>Exportar</p>
                    <ChevronDownIcon class="w-6 fill-neutral-50" />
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
                    <component
                      v-if="item.iconComponent"
                      :is="item.iconComponent"
                      class="w-8 h-8 fill-neutral-950 dark:fill-neutral-50"
                    />
                    <span v-else :class="item.icon" class="!text-[28px]" />
                    <p class="font-medium text-base">{{ item.label }}</p>
                  </Button>
                </div>
              </Popover>
              <div
                class="flex items-center gap-2 border border-neutral-200 dark:border-neutral-600 rounded-lg p-1 justify-between"
              >
                <Button
                  class="p-button-text p-button-sm !text-neutral-500"
                  @click="viewMode = 'table'"
                  v-tooltip.top="'Visualização em lista'"
                >
                  <i class="pi pi-list" />
                  <span class="sm:hidden inline">Listagem</span>
                </Button>

                <div class="w-px h-5 bg-neutral-200 dark:bg-neutral-600" />

                <Button
                  class="p-button-text p-button-sm"
                  @click="viewMode = 'cards'"
                  v-tooltip.top="'Visualização em cards'"
                >
                  <i class="pi pi-microsoft" />
                  <span class="sm:hidden inline">Bloco</span>
                </Button>
              </div>
            </div>
          </div>
        </template>

        <template #list="slotProps">
          <div class="flex flex-wrap gap-10 p-10 justify-center items-center">
            <div
              class="w-[240px] h-[250px] p-4 shadow-md rounded-lg border dark:border-neutral-600"
              v-for="(item, index) in slotProps.items"
              :key="index"
            >
              <div class="flex justify-between items-center">
                <ContractsManagmentsStatusComponent v-model:status="item.status" type="block" />
                <Button
                  icon="pi pi-ellipsis-v"
                  class="p-button-text p-button-rounded !text-neutral-950 dark:!text-neutral-50"
                  @click="toggleMenu($event, item)"
                  aria-haspopup="true"
                  aria-controls="options_menu_data_view"
                />
              </div>
              <div class="h-[120px]">
                <img alt="" class="w-full h-full object-contain" :src="TemplatePdfContract" />
              </div>
              <div
                class="text-neutral-900 dark:text-neutral-600 font-semibold mt-4 whitespace-nowrap overflow-hidden text-ellipsis text-left"
                :title="item.name"
              >
                {{ item.name }}
              </div>

              <div class="text-xs text-neutral-500 dark:text-neutral-500">
                <span>{{ item.buyer }}</span>
              </div>
            </div>
          </div>
        </template>

        <Paginator
          :total-records="contract?.meta.total"
          :rows="pagination.perPage"
          v-on:page="
            (pageState) => {
              pagination.page = pageState.page + 1
            }
          "
          v-model:first="rowIndex"
        />
      </DataView>

      <Menu
        id="options_menu"
        ref="menu"
        :model="menuItems as any"
        :popup="true"
        class="w-[200px]"
      />
      <Paginator
        :total-records="contract?.meta.total"
        :rows="pagination.perPage"
        v-on:page="
          (pageState) => {
            pagination.page = pageState.page + 1
          }
        "
        v-model:first="rowIndex"
      />
    </div>
  </div>

  <SendToSignatureModal v-model:sendToSignatureModal="sendToSignatureModal" />

  <ContractsDeleteModal />

  <div
    v-if="viewMode === 'table'"
    class="sm:hidden flex flex-col mt-4 sm:mt-6 md:mt-8 lg:mt-10 overflow-hidden rounded-xl"
  >
    <DataView :value="contract?.data" data-key="id" class="rounded-t-xl">
      <template #header>
        <div
          class="flex flex-col justify-between gap-5 pt-4 sm:flex-row sm:items-center sm:gap-2 sm:p-4"
        >
          <div class="flex gap-5">
            <IconField class="flex items-center w-full">
              <InputIcon class="pi pi-search" />
              <InputText
                v-model="search"
                :value="search"
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600 sm:max-w-[177px] sm:min-w-[177px] w-full"
                id="searchInput"
              />
            </IconField>
          </div>

          <div class="flex flex-col sm:flex-row gap-5 sm:items-center">
            <Select
              v-model="pagination.perPage"
              :options="resultsPerPageFormatted"
              optionLabel="label"
              option-value="value"
              class="w-full h-[38px] dark:!border-neutral-600"
            />

            <Button
              unstyled
              class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px]"
              @click="toggle"
            >
              <template #default>
                <div class="flex items-center gap-6 justify-between">
                  <p>Exportar</p>
                  <ChevronDownIcon class="w-6 fill-neutral-50" />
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
                  <component
                    v-if="item.iconComponent"
                    :is="item.iconComponent"
                    class="w-8 h-8 fill-neutral-950 dark:fill-neutral-50"
                  />
                  <span v-else :class="item.icon" class="!text-[28px]" />
                  <p class="font-medium text-base">{{ item.label }}</p>
                </Button>
              </div>
            </Popover>
            <div
              class="flex items-center gap-2 border border-neutral-200 dark:border-neutral-600 rounded-lg p-1 justify-between"
            >
              <Button
                class="p-button-text p-button-sm !text-neutral-500"
                @click="viewMode = 'table'"
                v-tooltip.top="'Visualização em lista'"
              >
                <i class="pi pi-list" />
                <span class="sm:hidden inline">Listagem</span>
              </Button>

              <div class="w-px h-5 bg-neutral-200 dark:bg-neutral-600" />

              <Button
                class="p-button-text p-button-sm"
                @click="viewMode = 'cards'"
                v-tooltip.top="'Visualização em cards'"
              >
                <i class="pi pi-microsoft" />
                <span class="sm:hidden inline">Bloco</span>
              </Button>
            </div>
          </div>
        </div>
      </template>
      <template #list="slotProps">
        <div class="flex flex-col p-2">
          <div v-for="(item, index) in slotProps.items" :key="index">
            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium content-center">ID do contrato</p>
              <div class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500">
                {{ item?.id || '-' }}
              </div>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium content-center">Título do Contrato</p>
              <div class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500">
                {{ item?.title || '-' }}
              </div>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium content-center">Título do Contrato</p>
              <div class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500">
                {{ item?.name || '-' }}
              </div>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium content-center">Data de Criação</p>
              <div class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500">
                {{ DateHelpers.isoToLocaleDateString(item?.createdAt) || '-' }}
              </div>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium content-center">Status</p>
              <div
                class="w-full text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
              >
                <ContractsManagmentsStatusComponent v-model:status="item.status" type="table" />
              </div>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium content-center">Última Atualização</p>
              <div class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500">
                {{ DateHelpers.isoToLocaleDateString(item?.updatedAt) || '-' }}
              </div>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium content-center">Responsável</p>
              <div class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500">
                {{ item?.buyer || '-' }}
              </div>
            </div>

            <div class="w-full p-2">
              <Button
                label="Mais Ações"
                class="bg-neutral-200 text-neutral-700 dark:bg-primary-500 dark:text-white font-semibold w-[310px] rounded-full h-[30px] flex items-center justify-center"
                @click="(event) => toggleMenu(event, item)"
                aria-haspopup="true"
                aria-controls="options_menu"
              />
            </div>
          </div>
        </div>
      </template>
    </DataView>

    <Menu id="options_menu" ref="menu" :model="menuItems as any" :popup="true" class="w-[200px]" />
    <Paginator
      :total-records="contract?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>
</template>
