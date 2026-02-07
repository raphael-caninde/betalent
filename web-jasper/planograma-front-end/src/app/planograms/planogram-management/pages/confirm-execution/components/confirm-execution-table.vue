<script setup lang="tsx">
import { debounce } from 'lodash'
import type { FileUploadSelectEvent } from 'primevue/fileupload'
import { useConfirm } from 'primevue/useconfirm'
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import { useAnnotation } from '@/app/planograms/planogram-management/model/hooks/use-annotation'
import { useDeleteImage } from '@/app/planograms/planogram-management/model/hooks/use-delete-image'
import { useGetPlanogramExecution } from '@/app/planograms/planogram-management/model/hooks/use-get-planogram-execution'
import { useUploadImage } from '@/app/planograms/planogram-management/model/hooks/use-upload-image'
import type { ConfirmExecutionSelectedOptions } from '@/app/planograms/planogram-management/model/models/confirm-execution'
import AppLoading from '@/core/components/app-loading.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import MageImageUploadIcon from '@/core/components/icons/mage-image-upload-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import ExportTablePdf from '@/core/components/news/export-table-pdf/export-table-pdf.vue'
import { useExportTablePDF } from '@/core/components/news/export-table-pdf/use-export-table'
import { customSort } from '@/core/model/hooks/use-custom-sort'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetCompanyClient } from '@/core/model/hooks/use-get-company-client'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import IconFormat from '../../../../../../core/components/icon-format.vue'

const route = useRoute()
const queries = route.query
const queriesFormatted = useFormatQueries(queries) as ConfirmExecutionSelectedOptions

const companyId = computed(() => queriesFormatted?.companyId)

const { data: getCompany } = useGetCompanyClient(companyId)

const confirm = useConfirm()
const { pagination, search, sort, debouncedSearch, rowIndex, resultsPerPageFormatted } =
  useTableSettings()

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as ConfirmExecutionSelectedOptions

  return { ...pagination, ...sort, search: debouncedSearch.value, ...queriesFormatted }
})

const { data: confirmExecutionPlanogram, isLoading } = useGetPlanogramExecution(params)

const observations = ref<Record<number, string>>({})

watch(confirmExecutionPlanogram, () => {
  confirmExecutionPlanogram.value?.data.map(({ id, observation }) => {
    observations.value[id] = observation
  })
})

const { mutate: uploadImage } = useUploadImage()

function onFileSelectCheckOut(
  event: FileUploadSelectEvent,
  planogramId: number,
  companyId?: number
) {
  const file = event.files[0]
  const reader = new FileReader()

  if (!file) return

  uploadImage({ image: file, planogramId, companyId })

  reader.readAsDataURL(file)
}

const attachedImageDialog = ref(false)
const attachedImageUrl = ref('')

function openImage(url: string) {
  attachedImageDialog.value = true
  attachedImageUrl.value = url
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

const { mutate: annotation } = useAnnotation()

function handleAnnotation(text: string, planogramId: number, companyId?: number) {
  debouncedUpdateAnnotation(text, planogramId, companyId)
}

const debouncedUpdateAnnotation = debounce(
  (text: string, planogramId: number, companyId?: number) => {
    annotation({ planogramId, annotation: text, companyId })
  },
  700
)

const { handleExport: exportCSV } = useExportTableData('csv', 'planogram_comments')
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'manage_planograms')

const exportPDFParams = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as ConfirmExecutionSelectedOptions

  return { paginate: false, ...queriesFormatted }
})

const enableFetchData = ref(false)

const { data: confirmExecutionExport, isFetched } = useGetPlanogramExecution(
  exportPDFParams,
  enableFetchData
)

const { handlePrint, componentRef } = useExportTablePDF(
  'Tabela de Confirmação de Execução de Planogramas',
  enableFetchData,
  isFetched
)
const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX, handlePrint)

const tableConfirmStructure: TableStructure = [
  { header: 'Loja', field: 'storeName', component: null, sort: '' },
  { header: 'Planograma', field: 'name', component: null, sort: '' },
  { header: 'Observações', field: 'observation', component: null, sort: '' },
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
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl max-lg:hidden">
    <DataTable
      :value="confirmExecutionPlanogram?.data"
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
        field="store"
        body-class=" text-sm"
        sortable
        header="Loja"
        class="sort-store-name"
        :sort-field="() => customSort('store_name', 'sort-store-name', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center text-neutral-500">
            <img :src="getCompany?.data.image!" class="w-[40px] h-[40px] rounded-full" alt="" />
            <p class="pr-3 text-sm font-bold">{{ slotProps.data.storeName }}</p>
          </div>
        </template>
      </Column>

      <Column
        field="name"
        body-class="text-sm text-neutral-500"
        class="sort-planogram-name"
        :sort-field="() => customSort('name', 'sort-planogram-name', sort)"
        sortable
        header="Planograma"
      />

      <Column body-class="text-sm" header="Upload de Imagens">
        <template #body="slotProps">
          <div class="flex gap-5 items-center min-w-max">
            <div class="h-10 w-[180px] rounded-full relative">
              <FileUpload
                mode="basic"
                @select="
                  (event) => onFileSelectCheckOut(event, slotProps.data.planogramId, companyId)
                "
                accept="image/*"
                auto
                customUpload
                severity="secondary"
                class="!absolute opacity-0 inset-0 h-10 w-[180px] !rounded-full mx-auto"
              />
              <div
                class="flex gap-2 items-center justify-center h-10 w-[180px] rounded-full border border-neutral-400"
              >
                <MageImageUploadIcon class="!text-lg" />
                <p>Anexar imagem</p>
              </div>
            </div>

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

      <Column
        sortable
        header="Observações"
        class="sort-observation"
        :sort-field="() => customSort('observation', 'sort-observation', sort)"
      >
        <template #body="slotProps">
          <div class="flex gap-4 items-center">
            <Textarea
              v-model="observations[slotProps.data.id]"
              rows="3"
              cols="30"
              class="resize-none max-w-56"
              placeholder="Deixe sua observação"
            />
          </div>
        </template>
      </Column>

      <Column header="Confirmar" :pt="{ columnHeaderContent: { class: 'justify-center' } }">
        <template #body="slotProps">
          <div class="flex gap-4 items-center justify-center">
            <Button
              @click="
                annotation({
                  planogramId: slotProps.data.planogramId,
                  annotation: observations[slotProps.data.id],
                  companyId
                })
              "
              class="h-9 w-32 !px-3 !py-4 !rounded-3xl"
              label="Enviar"
            />
          </div>
        </template>
      </Column>

      <Column field="feedback" body-class=" !text-neutral-500" sortable header="Feedback" />
    </DataTable>
    <Paginator
      :total-records="confirmExecutionPlanogram?.meta.total"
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
    <DataView :value="confirmExecutionPlanogram?.data" data-key="id" :rows="pagination.perPage">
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
        <div class="flex flex-col">
          <div
            v-for="(item, index) in slotProps.items"
            :key="index"
            class="px-4 py-3 border-t border-surface-200 dark:border-neutral-800"
          >
            <div class="flex items-center gap-4 mb-4">
              <img :src="getCompany?.data.image!" class="w-[40px] h-[40px] rounded-full" alt="" />
              <p class="text-sm font-bold">{{ item.storeName }}</p>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium">Planograma</p>
              <p class="text-neutral-500">{{ item.name }}</p>
            </div>

            <div
              class="flex flex-col justify-between pb-2 mb-4 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium mb-3">Upload de Imagens</p>

              <div class="flex gap-5 items-center min-w-max mb-5">
                <div class="h-10 w-full rounded-full relative">
                  <FileUpload
                    mode="basic"
                    @select="(event) => onFileSelectCheckOut(event, item.planogramId)"
                    accept="image/*"
                    auto
                    customUpload
                    severity="secondary"
                    class="!absolute opacity-0 inset-0 h-10 w-full !rounded-full mx-auto"
                  />
                  <div
                    class="flex gap-2 items-center justify-center h-10 w-full rounded-full border border-neutral-400"
                  >
                    <MageImageUploadIcon class="!text-lg" />
                    <p>Anexar imagem</p>
                  </div>
                </div>
              </div>

              <div class="flex gap-4 justify-center">
                <div
                  class="relative p-1 bg-white rounded"
                  v-for="(imageUrl, index) in item.images"
                  :key="index"
                >
                  <img
                    :src="`https://api-v2-staging.webjasper.com.br${imageUrl}`"
                    alt="Planograma"
                    class="max-h-12 min-h-12 min-w-max"
                    @click="() => openImage(`https://api-v2-staging.webjasper.com.br${imageUrl}`)"
                  />
                  <button
                    @click="() => handleDeleteImage(item.planogramId, imageUrl, companyId)"
                    class="pi pi-times absolute -top-2 -right-2 bg-neutral-100 text-black !text-[12px] dark:bg-neutral-900 dark:text-neutral-100 p-1 rounded-full"
                  />
                </div>
              </div>
            </div>

            <div
              class="flex flex-col justify-between mb-3 pb-2 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium mb-3">Observações</p>
              <div class="flex gap-4 items-center">
                <Textarea
                  @update:model-value="
                    (annotation) => handleAnnotation(annotation, item.planogramId, companyId)
                  "
                  :modelValue="item.observation"
                  rows="3"
                  cols="30"
                  class="resize-none w-full"
                  placeholder="Deixe sua observação"
                />
              </div>
            </div>

            <div class="flex justify-between mb-3">
              <p class="font-medium">Feedback</p>
              <p class="text-neutral-500">{{ item.feedback }}</p>
            </div>
          </div>
        </div>
      </template>
    </DataView>

    <Paginator
      :total-records="confirmExecutionPlanogram?.meta.total"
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
      :structure="tableConfirmStructure"
      :data-table="confirmExecutionExport?.data"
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
