<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import AppLoading from '@/core/components/app-loading.vue'
import BottomBar from '@/core/components/bottom-bar.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { NumberHelpers } from '@/core/infra/helpers/number-helpers'
import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'

import type { TableStructure } from '../../../../../../core/model/models/table-component'
import { RetailMediaHooks } from '../../../model/hooks/use-retail-media-hooks'
import { useGetSocialLink } from '../../../model/hooks/use-social-link'
import type { RetailMediaItemsResource } from '../../../model/models/retail-media'
import ReatailMediaGenerateContractModal from './reatail-media-generate-contract-modal.vue'
import ReatailMediaSaveNegotiationModal from './reatail-media-save-negotiation-modal.vue'
// import ReatailMediaSavedNegotiationModal from './reatail-media-saved-negotiation-modal.vue'
import ReatailMediaViewContractModal from './reatail-media-view-contract-modal.vue'
import RetailMediaAddItemModal from './retail-media-add-item-modal.vue'
import RetailMediaDeleteItemModal from './retail-media-delete-item-modal.vue'
import RetailMediaDeleteNegotiationModal from './retail-media-delete-negotiation-modal.vue'
import RetailMediaDuplicateNegotiationModal from './retail-media-duplicate-negotiation-modal.vue'
import RetailMediaEditItemModal from './retail-media-edit-item-modal.vue'
import RetailMediaSendEmailModal from './retail-media-send-email-modal.vue'

const route = useRoute()
const router = useRouter()
const { pagination, search, rowIndex, debouncedSearch, sort, resultsPerPageFormatted } =
  useTableSettings()

const {
  savedNegotiationModal,
  viewContractModal,
  generateContractModal,
  duplicateNegotiationModal,
  deleteNegotiationModal,
  deleteNegotiationItemModal,
  editItemModal,
  duplicateNegotiation,
  showSendEmailModa
} = storeToRefs(useRetailMediaStore())

const params = computed(() => ({
  ...pagination,
  ...sort,
  search: debouncedSearch.value
}))

const paramsRetailMedia = computed(() => {
  return { paginate: false }
})

const shouldDisableFields = computed(() => contractStatus.value === 'pending_signature')

const negotiationId = computed(() => {
  const paramsId = route.params.negotiationId
  return Number(paramsId)
})

const { isTenant } = useVerifyUserGroup()

const { data: categoriesOptions } = FilterHooks.tenant.useGetCategories()
const { data: supplierOptions } = FilterHooks.tenant.useGetSuppliers(isTenant)

const { mutate: updateRetailMedia } = RetailMediaHooks.tenant.useUpdateRetailMedia()

const { data: retailMedia } = RetailMediaHooks.tenant.useGetRetailMedia(paramsRetailMedia)

const { data: retailMediaItems } = RetailMediaHooks.tenant.useGetRetailMediaItems(
  negotiationId,
  params
)

const selectedSupplier = ref<string>()
const selectedCategory = ref<string>()

const dateRange = ref<[Date, Date]>()

const selectedRetailMediaItem = ref()

const { error } = useWebjasperToast()

const shareLink = ref('')

const prepareShareLink = () => {
  if (!retailMediaItems.value?.publicPageUrl) {
    error('Link de compartilhamento não disponível')
    return
  }

  const baseUrl = window.location.origin
  const path = encodeURIComponent(retailMediaItems.value.publicPageUrl)
  shareLink.value = `${baseUrl}/retail-media/visualization-item/${path}`
  return shareLink.value
}

const menu = ref()
const itemss = ref([
  {
    label: 'Excluir',
    icon: 'pi pi-trash',
    command: () => {
      deleteNegotiationModal.value = !deleteNegotiationModal.value
    }
  },

  {
    label: 'Gerar Contrato',
    icon: 'pi pi-file-plus',
    command: () => {
      generateContractModal.value = true
    },
    disabled: () => {
      return !!contractId.value
    }
  },
  {
    label: 'Editar Contrato',
    icon: 'pi pi-refresh',
    command: () => {
      router.push(`/trade/contrato/${contractId.value}`)
    },
    disabled: () => {
      return !contractId.value
    }
  },
  {
    label: 'Visualizar Contrato',
    icon: 'pi pi-eye',
    command: () => {
      viewContractModal.value = true
    },
    disabled: () => {
      return !contractId.value
    }
  },
  {
    label: 'Compartilhar Negociação',
    icon: 'pi pi-share-alt',
    command: () => {
      prepareShareLink()
      showSendEmailModa.value = true
    }
  }
])

const toggles = (event: Event) => {
  menu.value.toggle(event)
}

const menu2 = ref()
const items2 = ref([
  {
    label: 'Excluir',
    icon: 'pi pi-trash',
    command: () => {
      deleteNegotiationItemModal.value = !deleteNegotiationItemModal.value
    }
  },
  {
    label: 'Editar',
    icon: 'pi pi-pencil',
    command: () => {
      editItemModal.value = true
    }
  }
])

const toggle2 = (event: Event, data: RetailMediaItemsResource) => {
  selectedRetailMediaItem.value = data
  menu2.value.toggle(event)
}

const handleUpdateRetailMedia = () => {
  if (!selectedCategory.value || !selectedSupplier.value || !dateRange.value) {
    console.error('Preencha todos os campos obrigatórios!')
    return
  }

  updateRetailMedia({
    retailMediaId: Number(negotiationId.value),
    retailMedia: {
      category: selectedCategory.value,
      initialEffectiveDate: dateRange.value[0].toISOString().split('T')[0],
      endEffectiveDate: dateRange.value[1].toISOString().split('T')[0]
    }
  })
}

function handleSaveNegotiation() {
  handleUpdateRetailMedia()
  savedNegotiationModal.value = true
}

watch([retailMedia, retailMediaItems], () => {
  setRetailMediaOptions()
})

onMounted(() => {
  setRetailMediaOptions()
})

function setRetailMediaOptions() {
  if (!retailMedia.value) return
  const negotiation = retailMedia.value.data?.find((item) => item.id == String(negotiationId.value))
  selectedCategory.value = negotiation?.category
  selectedSupplier.value = `${negotiation?.supplier.id}`

  duplicateNegotiation.value = {
    category: negotiation?.category,
    supplier: `${negotiation?.supplier.id}`,
    items: retailMediaItems.value?.data
  }

  if (!negotiation?.initialEffectiveDate) return
  dateRange.value = [
    DateHelpers.isoToLocaleIso(negotiation?.initialEffectiveDate.split(' ')[0]),
    DateHelpers.isoToLocaleIso(negotiation?.endEffectiveDate.split(' ')[0])
  ]

  const dateSplitted = negotiation?.initialEffectiveDate.split(' ')[0]?.split('-')
  const initialNegotiationDate = new Date(
    Number(dateSplitted[0]),
    Number(dateSplitted[1]) - 1,
    Number(dateSplitted[2])
  )

  if (initialNegotiationDate <= new Date()) {
    isPossibleEdit.value = false
    return
  }
  isPossibleEdit.value = true
}

const retailMediaDetail = computed(() => {
  if (!retailMedia.value) return null
  return retailMedia.value.data?.find((item) => item.id == String(negotiationId.value)) || null
})

const contractId = computed(() => {
  if (!retailMediaDetail.value) return null
  return retailMediaDetail.value?.contract.id || null
})

const hasChanges = computed(() => {
  if (!retailMediaDetail.value) return false

  return (
    selectedCategory.value !== retailMediaDetail.value.category ||
    selectedSupplier.value !== String(retailMediaDetail.value.supplier.id) ||
    dateRange.value?.[0].toDateString() !==
      new Date(retailMediaDetail.value.initialEffectiveDate).toDateString() ||
    dateRange.value?.[1].toDateString() !==
      new Date(retailMediaDetail.value.endEffectiveDate).toDateString()
  )
})

const contractStatus = computed(() => {
  if (!retailMediaDetail.value?.contract) return ''
  return retailMediaDetail.value.contract?.status || ''
})
const isAddButtonDisabled = computed(() => contractStatus.value === 'pending_signature')

const isPossibleEdit = ref(true)

const LinksModal = ref(false)

const { data: links } = useGetSocialLink()

const { handleExport: exportCSV } = useExportTableData('csv', 'retail_media_items')
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'retail_media_items')

const exportPDFParams = computed(() => {
  return { paginate: false }
})

const enableFetchData = ref(false)

const { data: retailMediaItemsExport, isFetched } = RetailMediaHooks.tenant.useGetRetailMediaItems(
  negotiationId,
  exportPDFParams,
  enableFetchData
)

const { handlePrint, componentRef } = useExportTablePDF(
  'Tabela de Retail Media Items',
  enableFetchData,
  isFetched
)
const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX, handlePrint)

const tableStructure: TableStructure = [
  {
    header: 'Classificação',
    field: 'classification.name',
    component: null,
    sort: 'classification.name'
  },
  { header: 'Nº de Itens', field: 'numberOfItems', component: null, sort: 'numberOfItems' },
  {
    header: 'Valor da Negociação',
    field: 'value',
    component: null,
    sort: 'value'
  },
  { header: 'ID Lojas', field: 'stores', component: null, sort: 'stores' }
]

const StoresModal = ref(false)
const selectedStores = ref<string[]>([])

function openStoresModal(stores: string[]) {
  selectedStores.value = stores
  StoresModal.value = true
}
</script>

<template>
  <div class="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 sm:gap-0">
    <div>
      <Button
        class=""
        @click="() => router.push('/trade/retail-media')"
        link
        label="Voltar"
        icon="pi pi-arrow-left"
      />
      <p class="text-neutral-600 dark:text-neutral-400 font-semibold text-[24px] sm:text-[32px]">
        Negociação de Retail Media
      </p>
    </div>

    <div
      class="bg-neutral-50 dark:bg-neutral-950 w-full sm:w-fit flex flex-col sm:flex-row gap-2 sm:gap-10 px-4 py-6 rounded-xl"
    >
      <p>Valor da Negociação</p>
      <span class="text-primary-500 font-bold">
        {{ NumberHelpers.formatNumberCurrencyBRl(Number(retailMediaItems?.negotiationValue) || 0) }}
      </span>
    </div>
  </div>

  <div class="bg-neutral-50 dark:bg-neutral-950 p-8 mt-8 rounded-xl">
    <div class="flex flex-col sm:flex-row gap-6 sm:gap-10">
      <div class="flex flex-col mb-8 md:w-3/12">
        <label for="" class="font-medium mb-2">Categoria</label>

        <Select
          v-if="isPossibleEdit && !shouldDisableFields"
          v-model="selectedCategory"
          :options="categoriesOptions"
          optionLabel="label"
          optionValue="value"
          filter
          placeholder="Selecione uma categoria"
        />

        <p class="text-neutral-600" v-else>{{ retailMediaDetail?.category }}</p>
      </div>

      <div class="flex flex-col mb-8 md:w-5/12">
        <label for="" class="font-medium mb-2">Fornecedor</label>

        <Select
          v-if="isPossibleEdit && !shouldDisableFields"
          v-model="selectedSupplier"
          :options="supplierOptions"
          optionLabel="label"
          optionValue="value"
          filter
          placeholder="Selecione o fornecedor"
          class="max-w-md"
        />

        <p class="text-neutral-600" v-else>{{ retailMediaDetail?.supplier.name }}</p>
      </div>

      <div class="flex flex-col md:w-3/12">
        <label for="" class="font-medium mb-2">Inicio e fim da Vigência</label>
        <DatePicker
          v-if="isPossibleEdit && !shouldDisableFields"
          v-model="dateRange"
          selectionMode="range"
          dateFormat="dd/mm/yy"
          placeholder="Selecione uma data"
        />
        <p class="text-neutral-600" v-else>
          {{
            DateHelpers.isoToLocaleDateString(
              retailMediaDetail?.initialEffectiveDate.split(' ')[0],
              'pt-br'
            )
          }}
          -
          {{
            DateHelpers.isoToLocaleDateString(
              retailMediaDetail?.endEffectiveDate.split(' ')[0],
              'pt-br'
            )
          }}
        </p>
      </div>
    </div>

    <Button class="!h-5" link label="Visualizar Link" @click="LinksModal = true" />
  </div>

  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-2lg:hidden mb-20">
    <DataTable
      ref="filterComponent"
      :value="retailMediaItems?.data"
      :loading="false"
      sortMode="single"
      size="large"
      scroll-height="600px"
      class="bg-neutral-50 dark:bg-neutral-950 h-[685px]"
      scrollable
      :rows="pagination.perPage"
    >
      <template #loading>
        <div class="h-full w-full flex items-center">
          <AppLoading class="!w-[160px] !h-[160px] my-auto" />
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

      <template #empty>
        <div class="flex items-center justify-center gap-2 py-8 h-[514px]">
          <SearchPlus class="fill-neutral-500" /> Não foi encontrado nenhuma negociação
        </div>
      </template>

      <Column header="Classificação" field="classification" body-class="!text-neutral-500 text-sm">
        <template #body="{ data }">
          <div class="flex items-center gap-5">
            <img
              class="w-14 h-14 rounded-md object-cover"
              :src="data.classification.image"
              alt=""
            />
            <p>{{ data.classification.name }}</p>
          </div>
        </template>
      </Column>

      <Column header="Nº De Itens" field="numberOfItems" body-class="!text-neutral-500 text-sm" />

      <Column header="Valor da Negociação" field="value" body-class="!text-neutral-500 text-sm">
        <template #body="{ data }">
          {{ NumberHelpers.formatNumberCurrencyBRl(data.value) }}
        </template>
      </Column>

      <Column header="ID Lojas" field="stores" body-class="!text-neutral-500 text-sm">
        <template #body="{ data }">
          <div class="flex items-center">
            <div class="flex truncate">
              <p v-for="(id, index) in data.stores.slice(0, 5)" :key="id">
                <span v-if="index !== 0" class="ml-1"> -</span>{{ id }}
              </p>
            </div>
            <Button
              v-if="data.stores.length > 5"
              label="Ver Mais"
              class="ml-2 p-button-text p-button-sm"
              @click="openStoresModal(data.stores)"
            />
          </div>
        </template>
      </Column>

      <Column body-class="!text-neutral-500 text-sm">
        <template #body="{ data }">
          <Button
            class="!w-10 !h-10"
            unstyled
            icon="pi pi-ellipsis-v"
            @click="toggle2($event, data)"
          />
          <Menu ref="menu2" :model="items2" :popup="true" />
        </template>
      </Column>
    </DataTable>
    <Paginator
      :total-records="retailMediaItems?.meta?.total || 0"
      :rows="pagination.perPage"
      v-on:page="
      (pageState) => {
        pagination!.page! = pageState.page + 1
      }
    "
      v-model:first="rowIndex"
    />
  </div>

  <Dialog
    v-model:visible="LinksModal"
    modal
    :style="{ width: '40vw' }"
    :breakpoints="{ '960px': '90vw' }"
  >
    <template #header>
      <div class="w-full flex justify-center items-center relative">
        <h2 class="text-lg font-semibold">Links disponíveis</h2>
        <button
          @click="LinksModal = false"
          class="absolute right-0 top-0 p-2 text-gray-500 hover:text-black"
        ></button>
      </div>
    </template>

    <div v-if="links?.data?.length" class="mt-2">
      <DataTable :value="links.data" class="text-sm" responsiveLayout="scroll">
        <Column field="link" header="Link" sortable>
          <template #body="slotProps">
            <p :href="slotProps.data.link" class="text-primary-500 py-3">
              {{ slotProps.data.link }}
            </p>
          </template>
        </Column>
        <Column field="type" header="Tipo" sortable />
      </DataTable>
    </div>

    <div v-else class="text-center text-gray-400 py-10">Nenhum link cadastrado.</div>
  </Dialog>

  <BottomBar>
    <div class="flex gap-8">
      <Button
        class="w-full md:w-[230px] !text-neutral-600 !border-neutral-600"
        icon="pi pi-arrow-up"
        icon-pos="right"
        rounded
        label="Mais Ações"
        @click="toggles"
        outlined
      />
      <Menu ref="menu" id="overlay_menu" :model="itemss" :popup="true" />
    </div>

    <div class="flex gap-8">
      <Button
        class="w-full flex-1 md:w-[230px]"
        rounded
        label="Duplicar"
        outlined
        @click="duplicateNegotiationModal = true"
      />
      <Button
        class="w-full flex-1 md:w-[230px]"
        rounded
        label="Salvar"
        :disabled="!hasChanges"
        v-if="isPossibleEdit"
        @click="handleSaveNegotiation"
      />
    </div>
  </BottomBar>

  <ReatailMediaGenerateContractModal />
  <ReatailMediaViewContractModal v-model:contractId="contractId" />
  <!-- <ReatailMediaSavedNegotiationModal /> -->
  <ReatailMediaSaveNegotiationModal />
  <RetailMediaDuplicateNegotiationModal />
  <RetailMediaAddItemModal
    v-model:is-possible-create="isPossibleEdit"
    :disabled="isAddButtonDisabled"
  />
  <RetailMediaDeleteNegotiationModal />
  <RetailMediaDeleteItemModal v-model:retailMediaItem="selectedRetailMediaItem" />
  <RetailMediaSendEmailModal
    v-model:showSendEmailModa="showSendEmailModa"
    :share-link="shareLink"
  />
  <RetailMediaEditItemModal
    v-model:retailMediaItem="selectedRetailMediaItem"
    v-model:negotiationId="negotiationId"
  />

  <div class="sm:hidden flex flex-col mt-4 sm:mt-6 md:mt-8 lg:mt-10 overflow-hidden rounded-xl">
    <DataView :value="retailMediaItems?.data" data-key="id" class="rounded-t-xl">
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
          </div>
        </div>
      </template>
      <template #list="slotProps">
        <div class="flex flex-col p-2">
          <div v-for="(item, index) in slotProps.items" :key="index">
            <div
              class="flex flex-col justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium text-neutral-950 dark:text-neutral-50">Classificação</p>

              <div
                class="w-full text-right font-small text-sm text-neutral-500 flex flex-row items-end gap-2 justify-between"
              >
                <img
                  v-if="item?.classification?.image"
                  class="w-12 h-12 rounded object-cover"
                  :src="item.classification.image"
                  alt=""
                />
                <span class="break-words w-full text-right">{{
                  item?.classification?.name || '-'
                }}</span>
              </div>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium content-center text-neutral-950 dark:text-neutral-50">
                Nº De Itens
              </p>
              <div class="w-44 text-right rounded-full font-small text-sm py-1 text-neutral-500">
                {{ item?.numberOfItems || '-' }}
              </div>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium content-center text-neutral-950 dark:text-neutral-50">
                Valor da Negociação
              </p>
              <div class="w-44 text-right rounded-full font-small text-sm py-1 text-neutral-500">
                {{ NumberHelpers.formatNumberCurrencyBRl(item.value) }}
              </div>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium content-center text-neutral-950 dark:text-neutral-50">
                ID Lojas
              </p>

              <div class="flex items-center w-44 justify-end">
                <div
                  class="flex truncate text-right rounded-full font-small text-sm py-1 text-neutral-500"
                >
                  <template v-if="item?.stores?.length">
                    <p v-for="(id, index) in item.stores.slice(0, 5)" :key="id">
                      <span v-if="index !== 0"> - </span>{{ id }}
                    </p>
                  </template>
                  <span v-else>-</span>
                </div>

                <Button
                  v-if="item?.stores?.length > 5"
                  label="Ver Mais"
                  class="ml-2 p-button-text p-button-sm"
                  @click="openStoresModal(item.stores)"
                />
              </div>
            </div>

            <div class="w-full p-2">
              <Button
                label="Ações"
                class="!text-neutral-950 !bg-neutral-400 dark:!text-neutral-50 dark:!bg-neutral-700 font-small w-[310px] rounded-full h-[30px] flex items-center justify-center"
                @click="(event) => toggle2(event, item)"
                aria-haspopup="true"
                aria-controls="options_menu"
              />
            </div>
          </div>
        </div>
        <div class="hidden">
          <ExportTablePdf
            ref="componentRef"
            :structure="tableStructure"
            :data-table="retailMediaItemsExport?.data"
          />
        </div>
      </template>
    </DataView>
    <Dialog
      header="ID das Lojas desta Negociação"
      v-model:visible="StoresModal"
      modal
      :closable="true"
      :style="{ width: 'auto', height: 'auto' }"
    >
      <div class="flex flex-wrap">
        <p v-for="(id, index) in selectedStores" :key="id" class="mr-1">
          <span v-if="index !== 0"> - </span>{{ id }}
        </p>
      </div>
    </Dialog>
    <Menu ref="menu2" :model="items2" :popup="true" />
    <Paginator
      :total-records="retailMediaItems?.meta.total"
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
