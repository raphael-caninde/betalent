<script setup lang="tsx">
import { useConfirm } from 'primevue/useconfirm'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import { useDeleteImage } from '@/app/planograms/planogram-management/model/hooks/use-delete-image'
import { useGetPlanogramExecution } from '@/app/planograms/planogram-management/model/hooks/use-get-planogram-execution'
import type { CheckExecutionSelectedOptions } from '@/app/planograms/planogram-management/model/models/check-execution'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import StatusComponent from '@/core/components/table-component/components/status-component.vue'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetCompanyClient } from '@/core/model/hooks/use-get-company-client'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import IconFormat from '../../../../../../core/components/icon-format.vue'
import CheckExecutionRejectPlanogram from './check-execution-reject-planogram.vue'
import CheckExecutionValidatePlanogramDialog from './check-execution-validate-planogram-dialog.vue'
import CheckExecutionViewPlanogramDialog from './check-execution-view-planogram-dialog.vue'

const confirm = useConfirm()
const route = useRoute()
const queries = route.query
const queriesFormatted = useFormatQueries(queries) as CheckExecutionSelectedOptions

const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const companyId = computed(() => queriesFormatted?.companyId)

const { data: getCompany } = useGetCompanyClient(companyId)

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as CheckExecutionSelectedOptions

  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value,
    ...queriesFormatted
  }
})

const { data: checkExecutionPlanogram } = useGetPlanogramExecution(params)

const viewPlanogramVisible = ref(false)
const validatePlanogramVisible = ref(false)
const rejectPlanogramVisible = ref(false)
const planogramId = ref(-1)
const images = ref<string[]>([])

const statusColor: Record<string, string> = {
  approved: 'text-success-500',
  rejected: 'text-danger-400',
  in_approval: 'text-warning-500',
  pending: 'text-primary-500'
}

const statusLabel: Record<string, string> = {
  approved: 'Aprovado',
  rejected: 'Recusado',
  in_approval: 'Aguardando Validação',
  pending: 'Pendente'
}

const attachedImageDialog = ref(false)
const attachedImageUrl = ref('')

function openImage(url: string) {
  attachedImageDialog.value = true
  attachedImageUrl.value = url
}

function handleValidatePlanogramVisible(id: number, imagesUrl: string[]) {
  validatePlanogramVisible.value = true
  planogramId.value = id
  images.value = imagesUrl
}

function handleViewPlanogramVisible(id: number) {
  viewPlanogramVisible.value = true
  planogramId.value = id
}

const { mutate: deleteImage } = useDeleteImage()

function handleDeleteImage(planogramId: number, image: string, companyId?: number) {
  confirm.require({
    message: 'Confirmar exclusão da imagem no banco de dados?',
    header: 'Confirmar Exclusão',
    rejectProps: {
      label: 'Cancelar',
      severity: 'secondary',
      outlined: true,
      class: '!rounded-full !w-[107px] !py-3 !px-4 !h-10 !text-base !font-medium '
    },
    acceptProps: {
      label: 'Excluir',
      class:
        '!rounded-full !py-3 !px-3 !w-[107px] !bg-red-500 !border-none !h-10 !text-base !text-white !font-medium !bg-primary-500'
    },

    accept: () => {
      const lastItem = image.split('/')
      const name = lastItem[lastItem.length - 1]
      deleteImage({ planogramId, image: name, companyId })
    }
  })
}

const { handleExport: exportCSV } = useExportTableData('csv', 'planograms_validation')
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'planograms_validation')

const exportPDFParams = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as CheckExecutionSelectedOptions

  return { paginate: false, ...queriesFormatted }
})

const enableFetchData = ref(false)

const { data: checkExecutionPlanogramsExport, isFetched } = useGetPlanogramExecution(
  exportPDFParams,
  enableFetchData
)

const { handlePrint, componentRef } = useExportTablePDF(
  'Tabela de Verificar Execução em Lojas',
  enableFetchData,
  isFetched
)
const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX, handlePrint)

const tableCheckStructure: TableStructure = [
  { header: 'Loja', field: 'storeName', component: null, sort: '' },
  { header: 'Planograma', field: 'name', component: null, sort: '' },
  { header: 'Status', field: 'Status', component: StatusComponent, sort: '' },
  { header: 'Imagens', field: 'image', component: null, sort: '' },
  { header: 'Observações', field: 'observation', component: null, sort: '' },
  { header: 'Dias/Status', field: 'daysUpload', component: null, sort: '' },
  { header: 'Feedback', field: 'feedback', component: null, sort: '' }
]
</script>

<template>
  <ConfirmDialog>
    <template #message="slotProps">
      <div class="flex gap-4 fill-danger-500 max-w-[480px] h-[80px]">
        <i class="!text-[24px] pi pi-info-circle text-red-500" />
        <p>{{ slotProps?.message?.message }}</p>
      </div>
    </template>
  </ConfirmDialog>

  <CheckExecutionViewPlanogramDialog
    v-if="viewPlanogramVisible"
    v-model:view-planogram-visible="viewPlanogramVisible"
    v-model:planogram-id="planogramId!"
  />

  <CheckExecutionValidatePlanogramDialog
    v-model:validate-planogram-visible="validatePlanogramVisible"
    v-model:reject-planogram-visible="rejectPlanogramVisible"
    v-model:planogram-id="planogramId!"
    v-model:images="images"
    v-if="validatePlanogramVisible"
  />

  <CheckExecutionRejectPlanogram
    v-model:validate-planogram-visible="validatePlanogramVisible"
    v-model:reject-planogram-visible="rejectPlanogramVisible"
    v-model:planogram-id="planogramId!"
  />

  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-lg:hidden">
    <DataTable
      :value="checkExecutionPlanogram?.data"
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
                placeholder="Pesquisar"
                class="h-9 !rounded-lg dark:!border-neutral-600"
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

      <Column
        sortable
        header="Loja"
        class="sort-store-name"
        :sort-field="() => customSort('store_name', 'sort-store-name', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center text-neutral-500 min-w-[200px] overflow-hidden">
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
        field="name"
        body-class=" text-neutral-500"
        sortable
        header="Planograma"
        class="sort-planogram-name"
        :sort-field="() => customSort('name', 'sort-planogram-name', sort)"
      />

      <Column header="Validar" :pt="{ columnHeaderContent: { class: 'justify-center' } }">
        <template #body="slotProps">
          <Button
            class="!bg-primary-500 !text-white !rounded-full !px-8 !py-2.5 !text-medium !font-sm hover:!bg-orange-600"
            @click="
              () =>
                handleValidatePlanogramVisible(slotProps.data.planogramId, slotProps.data.images)
            "
            :disabled="slotProps.data.status !== 'in_approval'"
          >
            Validar
          </Button>
        </template>
      </Column>

      <Column header="Imagens">
        <template #body="slotProps">
          <div class="flex gap-5 items-center min-w-max">
            <div class="flex gap-4">
              <div
                class="relative p-1 bg-white rounded"
                v-for="(imageUrl, index) in slotProps.data.images"
                :key="index"
              >
                <img
                  :src="`${imageUrl}`"
                  alt="Planograma"
                  class="max-h-12 min-h-12 min-w-max"
                  @click="() => openImage(`${imageUrl}`)"
                />
                <button
                  @click="() => handleDeleteImage(slotProps.data.planogramId, imageUrl, companyId)"
                  class="pi pi-times absolute -top-2 -right-2 bg-neutral-100 text-black !text-[12px] dark:bg-neutral-900 dark:text-neutral-100 p-1 rounded-full"
                />
              </div>
            </div>
          </div>
        </template>
      </Column>

      <Column field="observation" class="font-normal" sortable header="Observações" />

      <Column
        field="Status"
        sortable
        header="Status"
        class="sort-status"
        :sort-field="() => customSort('status', 'sort-status', sort)"
      >
        <template #body="slotProps">
          <p v-if="slotProps.data.status === 'in_approval'">-</p>
          <p class="text-xs font-semibold" :class="statusColor[slotProps.data?.status]" v-else>
            {{ statusLabel[slotProps.data?.status]?.toUpperCase() }}
          </p>
        </template>
      </Column>

      <Column
        header="Dias da Execução"
        field="days_upload"
        :headerStyle="{ whiteSpace: 'nowrap' }"
        sortable
        class="sort-days_upload"
        :sort-field="() => customSort('days_upload', 'sort-days_upload', sort)"
      >
        <template #body="slotProps">
          <div class="flex flex-col space-y-1">
            <div class="text-neutral-600 font-medium">
              <span class="font-normal" v-if="slotProps.data.daysUpload !== null"
                >{{ slotProps.data.daysUpload }} dias</span
              >
              <span class="font-normal" v-else>-</span>
            </div>
          </div>
        </template>
      </Column>

      <Column header="Visualizar Planograma" header-class="text-nowrap" class="text-nowrap">
        <template #body="slotProps">
          <Button
            class="!bg-transparent !border-none !text-neutral-500 !underline !hover:text-neultra-600 w-full"
            @click="() => handleViewPlanogramVisible(slotProps.data.planogramId)"
          >
            Visualizar Planograma
          </Button>
        </template>
      </Column>

      <Column
        field="feedback"
        sortable
        header="Feedback"
        body-class="!min-w-[300px] text-neutral-500"
        class="sort-observation"
        :sort-field="() => customSort('observation', 'sort-observation', sort)"
      />
    </DataTable>
    <Paginator
      :total-records="checkExecutionPlanogram?.meta.total"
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
    <DataView :value="checkExecutionPlanogram?.data" data-key="id" :rows="pagination.perPage">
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
            option-value="value"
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
        <div
          v-for="item in slotProps.items"
          :key="item.id"
          class="flex flex-col gap-4 p-4 border-b border-neutral-300 dark:border-neutral-800"
        >
          <div class="flex gap-4 items-center">
            <img :src="getCompany?.data.image!" class="w-[40px] h-[40px] rounded-full" alt="" />
            <p class="text-sm font-bold text-neutral-500">
              {{ item.storeName }}
            </p>
          </div>

          <div
            class="flex gap-4 justify-between text-neutral-500 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
          >
            <p class="text-neutral-500"><strong>Planograma:</strong></p>
            {{ item.name }}
          </div>

          <div
            class="flex gap-4 justify-between items-center border-b-2 pb-3 border-dashed border-neutral-300 dark:border-neutral-700"
          >
            <p class="text-neutral-500"><strong>Status:</strong></p>
            <Button
              class="!bg-primary-500 !text-white !rounded-full !px-8 !py-1.5 !text-medium !font-sm hover:!bg-orange-600"
              @click="() => handleValidatePlanogramVisible(item.planogramId, item.images)"
              v-if="item.status === 'in_approval'"
            >
              Validar
            </Button>
            <p class="text-xs font-semibold" :class="statusColor[item?.status]" v-else>
              {{ statusLabel[item?.status]?.toUpperCase() }}
            </p>
          </div>

          <div
            class="flex flex-col justify-between mb-4 pb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
          >
            <p class="text-neutral-500 font-bold mb-3">Imagens:</p>

            <div class="flex gap-5 items-center min-w-max">
              <div class="flex gap-4">
                <div
                  class="relative p-1 bg-white rounded"
                  v-for="(imageUrl, index) in item.images"
                  :key="index"
                >
                  <img
                    :src="`${imageUrl}`"
                    alt="Planograma"
                    class="max-h-12 min-h-12 min-w-max"
                    @click="() => openImage(`${imageUrl}`)"
                  />
                  <button
                    @click="() => handleDeleteImage(item.planogramId, imageUrl, companyId)"
                    class="pi pi-times absolute -top-2 -right-2 bg-neutral-100 text-black !text-[12px] dark:bg-neutral-900 dark:text-neutral-100 p-1 rounded-full"
                  />
                </div>
              </div>
            </div>
          </div>

          <div
            class="flex items-center gap-20 justify-between text-neutral-500 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
          >
            <p class="text-neutral-500"><strong>Observações:</strong></p>
            {{ item.observation }}
          </div>

          <div
            class="flex items-center gap-4 justify-between border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
          >
            <p class="text-neutral-500 pt-4 whitespace-nowrap">
              <strong>Dias / Status:</strong>
            </p>
            <div class="flex flex-col">
              <div class="text-neutral-600 font-medium">
                <span class="font-semibold text-sm text-neutral-500 mr-2"> Qtd.:</span>
                <span class="font-normal">{{ item.daysUpload }} dias</span>
              </div>
              <div class="text-neutral-600 font-medium flex items-center">
                <span class="font-semibold text-sm text-neutral-500 mr-2">Imagen's:</span>
                <p class="text-xs font-semibold" :class="statusColor[item?.status]">
                  {{ statusLabel[item?.status] }}
                </p>
              </div>
            </div>
          </div>

          <div
            class="flex items-center justify-between border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
          >
            <p class="text-neutral-500"><strong> Visualizar Planograma</strong></p>
            <Button
              class="!bg-transparent !border-none !text-neutral-500 !underline !hover:text-neultra-600"
              @click="() => handleViewPlanogramVisible(item.planogramId)"
            >
              Visualizar Planograma
            </Button>
          </div>

          <div class="flex justify-between mb-3">
            <p class="text-neutral-500"><strong>Feedback</strong></p>
            <p>{{ item.feedback }}</p>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="checkExecutionPlanogram?.meta.total"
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
      :structure="tableCheckStructure"
      :data-table="checkExecutionPlanogramsExport?.data"
    />
  </div>
  <Dialog modal v-model:visible="attachedImageDialog" class="!rounded-lg" header=" ">
    <div class="w-[80dvw] h-[75dvh]">
      <p class="text-neutral-700 text-2xl font-bold text-center dark:text-neutral-300 mb-8">
        IMAGEM ANEXADA
      </p>
      <img :src="attachedImageUrl" class="h-[90%] w-auto mx-auto object-contain" alt="" />
    </div>
  </Dialog>
</template>

<style lang="css">
.p-select {
  border-radius: 8px !important;
}
</style>
