<script setup lang="ts">
import { useConfirm } from 'primevue/useconfirm'
import { computed, onMounted, ref } from 'vue'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import AppLoading from '@/core/components/app-loading.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import { NumberHelpers } from '@/core/infra/helpers/number-helpers'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import { useActivateOpportunity } from '../../../model/hooks/use-activate-opportunity'
import { useDeactivateOpportunity } from '../../../model/hooks/use-deactivate-opportunity'
import { useGetOpportunities } from '../../../model/hooks/use-get-opportunities'
import type { Opportunity } from '../../../model/models/opportuny'
import OpportunityDelete from './opportunity-delete.vue'
import RegisterOpportunityModal from './register-opportunity-modal.vue'
import SocialLink from './social-link.vue'

const confirm = useConfirm()

const { pagination, search, sort, resultsPerPageFormatted, debouncedSearch, rowIndex } =
  useTableSettings()

const params = computed(() => {
  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value
  }
})

const { data: opportunities, isFetching, refetch } = useGetOpportunities(params)

onMounted(() => {
  refetch()
})

const { mutateAsync: activateOpportunity } = useActivateOpportunity()
const { mutateAsync: deactivateOpportunity } = useDeactivateOpportunity()

const isEditModalOpen = ref(false)

const opportunityToEdit = ref<Opportunity | null>(null)

const openEditModal = () => {
  isEditModalOpen.value = true
}

const isDeleteModalOpen = ref(false)

const openDeleteModal = () => {
  isDeleteModalOpen.value = true
}

const rowClass = (index: number) => {
  return Number(index) % 2 === 0 ? 'bg-neutral-400 bg-neutral-300' : 'bg-neutral-800 bg-neutral-200'
}

const toggleOpportunityStatus = (opportunity: Opportunity) => {
  confirm.require({
    message: `Deseja realmente ${opportunity.isActive ? 'desativar' : 'ativar'} a oportunidade ${opportunity.name}?`,
    header: 'Confirmação',
    icon: 'pi pi-exclamation-circle',
    accept: () => {
      if (opportunity.isActive) {
        deactivateOpportunity(Number(opportunity.id))
      } else {
        activateOpportunity(Number(opportunity.id))
      }
      confirm.close()
    },
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-28 !py-3 !px-4 !h-10 !text-base !font-medium'
    },
    acceptProps: {
      label: opportunity.isActive ? 'Desativar' : 'Ativar',
      class: `!rounded-full !py-3 !px-3 !w-28 !border-none !h-10 !text-base !text-white !font-medium ${
        opportunity.isActive ? '!bg-danger-400' : '!bg-success-500'
      }`
    }
  })
}

const selectedImage = ref<string | undefined>(undefined)
const showImageDialog = ref(false)

const openImage = (imageSrc: string) => {
  selectedImage.value = imageSrc
  showImageDialog.value = true
}

const menu = ref()

const menuItems = ref([
  {
    label: 'Editar',
    icon: 'pi pi-pencil',
    command: () => {
      openEditModal()
    }
  },
  {
    label: 'Excluir',
    icon: 'pi pi-trash',
    command: () => {
      openDeleteModal()
    }
  }
])

const toggleMenu = (event: Event, opportunity: Opportunity) => {
  opportunityToEdit.value = opportunity
  if (menu.value) {
    menu.value.toggle(event)
  }
}

const { handleExport: exportCSV } = useExportTableData('csv', 'classifications')
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'classifications')

const exportPDFParams = computed(() => {
  return { paginate: false }
})

const enableFetchData = ref(false)

const { data: opportunityTableExport, isFetched } = useGetOpportunities(
  exportPDFParams,
  enableFetchData
)

const { handlePrint, componentRef } = useExportTablePDF(
  'Tabela de Oportunidades',
  enableFetchData,
  isFetched
)
const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX, handlePrint)

const tableStructure: TableStructure = [
  { header: 'Nomenclatura', field: 'name', component: null, sort: 'name' },
  { header: 'Valor', field: 'value', component: null, sort: 'value' },
  { header: 'Ponto', field: 'type', component: null, sort: 'type' },
  { header: 'Chave', field: 'key', component: null, sort: 'key' },
  { header: 'Status', field: 'isActive', component: null, sort: 'status' }
]
</script>

<template>
  <SocialLink />

  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden">
    <DataTable
      :value="opportunities?.data"
      :loading="isFetching"
      sortMode="single"
      size="large"
      scrollHeight="600px"
      scrollable
      stripedRows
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
                class="h-9 !rounded-lg dark:!border-neutral-600 max-w-[177px] min-w-[177px]"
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
                  <p class="text-base font-medium">{{ item.label }}</p>
                </Button>
              </div>
            </Popover>
          </div>
        </div>
      </template>

      <Column header="Imagem" body-class="image-column">
        <template #body="slotProps">
          <div class="flex justify-center">
            <img
              v-if="slotProps.data.image"
              :src="slotProps.data.image"
              alt=""
              class="w-16 h-16 object-contain rounded"
              @click="openImage(slotProps.data.image)"
            />
            <div v-else class="w-16 h-16 flex items-center justify-center bg-gray-100 rounded">
              <i class="pi pi-image text-gray-400 text-xl"></i>
            </div>
          </div>
        </template>
      </Column>

      <Column
        body-class="!text-neutral-500 text-sm"
        field="name"
        header="Nomenclatura"
        class="sort-filter-name"
        sortable
        :sort-field="() => customSort('name', 'sort-filter-name', sort)"
      />

      <Column
        body-class="!text-neutral-500 text-sm"
        field="value"
        header="Valor"
        class="sort-filter-value"
        sortable
        :sort-field="() => customSort('value', 'sort-filter-value', sort)"
      >
        <template #body="slotProps">
          <div class="flex items-center gap-4">
            <p v-if="slotProps.data?.value" class="text-sm font-normal !text-neutral-500">
              {{ NumberHelpers.formatCurrency(slotProps.data.value, 'pt-BR') }}
            </p>
          </div>
        </template>
      </Column>

      <Column
        body-class="!text-neutral-500 text-sm"
        field="type"
        header="Ponto"
        class="sort-filter-type"
        sortable
        :sort-field="() => customSort('type', 'sort-filter-type', sort)"
      />

      <Column
        body-class="!text-neutral-500 text-sm"
        field="key"
        header="Chave"
        class="sort-filter-key"
        sortable
        :sort-field="() => customSort('key', 'sort-filter-key', sort)"
      />

      <Column
        body-class="!text-neutral-500 text-sm"
        field="isActive"
        header="Status"
        class="sort-filter-status"
        sortable
        :sort-field="() => customSort('is_active', 'sort-filter-status', sort)"
      >
        <template #body="slotProps">
          <div class="flex items-center gap-3">
            <p class="font-bold text-neutral-500">
              {{ slotProps.data.isActive ? 'Ativado' : 'Desativado' }}
            </p>
            <ToggleSwitch
              :modelValue="slotProps.data.isActive"
              @update:modelValue="() => toggleOpportunityStatus(slotProps.data)"
            />
          </div>
        </template>
      </Column>

      <Column body-class="!text-neutral-500 text-sm">
        <template #body="slotProps">
          <div class="flex justify-between items-center gap-2">
            <Button
              icon="pi pi-ellipsis-v"
              class="p-button-text p-button-rounded"
              @click="toggleMenu($event, slotProps.data)"
              aria-haspopup="true"
              aria-controls="options_menu"
            />

            <Menu id="options_menu" ref="menu" :model="menuItems" :popup="true" class="w-[200px]" />
          </div>
        </template>
      </Column>
    </DataTable>

    <RegisterOpportunityModal
      v-model:opportunities="opportunities"
      v-model:opportunity="opportunityToEdit"
      v-model:isVisibleRegisterOpportunity="isEditModalOpen"
    />

    <Paginator
      :total-records="opportunities?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>

  <div
    class="flex flex-col mt-10 overflow-hidden rounded-xl 2lg:hidden bg-neutral-50 dark:bg-neutral-950"
  >
    <DataView :value="opportunities?.data" data-key="id">
      <template #header>
        <div class="flex flex-col items-center justify-between gap-5 p-5 mb-2 rounded-xl">
          <IconField class="flex items-center w-full">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="search"
              placeholder="Pesquisar"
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

      <template #list="opportunity">
        <div class="flex flex-col">
          <div
            v-for="(item, index) in opportunity.items"
            :key="index"
            class="px-4 py-3"
            :class="rowClass(index)"
          >
            <div class="flex items-center gap-4 mb-4">
              <div class="flex-shrink-0">
                <img
                  v-if="item.image"
                  :src="item.image"
                  class="w-16 h-16 rounded object-contain"
                  alt=""
                />
                <div v-else class="w-16 h-16 flex items-center justify-center bg-gray-100 rounded">
                  <i class="pi pi-image text-gray-400 text-xl"></i>
                </div>
              </div>
              <div>
                <p class="text-sm font-bold">{{ item.name }}</p>
                <p class="text-sm text-neutral-500">{{ item.key }}</p>
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="font-medium text-sm">Valor</p>
                <p v-if="item.value">{{ NumberHelpers.formatCurrency(item.value, 'pt-BR') }}</p>
              </div>

              <div>
                <p class="font-medium text-sm">Ponto</p>
                <p>{{ item.type }}</p>
              </div>

              <div>
                <p class="font-medium text-sm">Status</p>
                <div class="flex items-center gap-2">
                  <p>{{ item.isActive ? 'Ativo' : 'Inativo' }}</p>
                  <ToggleSwitch
                    :modelValue="item.isActive"
                    @update:modelValue="() => toggleOpportunityStatus(item)"
                  />
                </div>
              </div>

              <div>
                <div class="flex items-center gap-2">
                  <Button
                    icon="pi pi-ellipsis-v"
                    class="p-button-text p-button-rounded"
                    @click="toggleMenu($event, item)"
                    aria-haspopup="true"
                    aria-controls="options_menu"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Menu id="options_menu" ref="menu" :model="menuItems" :popup="true" class="w-[200px]" />
    <Paginator
      :total-records="opportunities?.meta?.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
    <div class="hidden">
      <ExportTablePdf
        ref="componentRef"
        :structure="tableStructure"
        :data-table="opportunityTableExport?.data"
      />
    </div>
  </div>
  <OpportunityDelete v-model="isDeleteModalOpen" v-model:opportunity="opportunityToEdit" />
  <Dialog v-model:visible="showImageDialog" modal :style="{ width: '50vw' }">
    <template #header>
      <p
        class="text-2xl translate-x-5 mx-auto font-bold max-md:text-neutral-600 max-md:dark:text-neutral-300"
      >
        IMAGEM
      </p>
    </template>

    <div class="flex justify-center">
      <img :src="selectedImage" alt="" class="max-w-full max-h-[100vh] rounded-lg" />
    </div>
  </Dialog>
</template>

<style lang="css">
.bg-neutral-200 {
  background: #e8e8ed !important;
}

.app-dark .bg-neutral-800 {
  background: #2f3033 !important;
}

.image-column {
  width: 100px;
  min-width: 100px;
}

.image-column img {
  max-width: 100%;
  max-height: 100%;
}

.p-button-text.p-button-rounded {
  @apply text-neutral-600 dark:text-neutral-300;
}
</style>
