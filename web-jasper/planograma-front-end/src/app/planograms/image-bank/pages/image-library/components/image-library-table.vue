<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref, toRaw, toValue, watch } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import { useGetImageBank } from '@/app/planograms/image-bank/model/hooks/use-get-image-bank'
import { useUpdateMultipleProductsDimension } from '@/app/planograms/image-bank/model/hooks/use-update-multiple-products-dimension'
import type {
  ImageBank,
  ImageLibraySelectedOptions
} from '@/app/planograms/image-bank/model/models/image-library'
import AppLoading from '@/core/components/app-loading.vue'
import BottomBar from '@/core/components/bottom-bar.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import SearchPlus from '@/core/components/icons/search-plus.vue'
import TableAspectRatioOff from '@/core/components/icons/table-aspect-ratio-off.vue'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import { useImageBankStore } from '@/core/stores/image-bank-store'

import IconFormat from '../../../../../../core/components/icon-format.vue'
import DataViewComponent from './data-view-component.vue'
import ImageLibraryEditProduct from './image-library-edit-product.vue'

const { imageBankUploadedFile } = storeToRefs(useImageBankStore())

const showDialogEditProduct = ref(false)

const route = useRoute()

const { pagination, search, resultsPerPageFormatted, rowIndex, debouncedSearch } =
  useTableSettings()

const exportParams = computed(() => {
  const queries = route.query
  const selectedOptions = useFormatQueries(queries) as ImageLibraySelectedOptions

  return {
    company_id: selectedOptions?.companyId
  }
})

const { handleExport: exportCSV } = useExportTableData('csv', 'bank_image', exportParams)
const { handleExport: exportXLSX } = useExportTableData('xlsx', 'bank_image', exportParams)

const { exportFile, items, toggle } = useExportTableFile(exportCSV, exportXLSX)

const enabled = computed(() => {
  const queries = route.query
  const selectedOptions = useFormatQueries(queries) as ImageLibraySelectedOptions

  return imageBankUploadedFile.value === null && !!selectedOptions?.companyId
})

const params = computed(() => {
  const queries = route.query
  const selectedOptions = useFormatQueries(queries) as ImageLibraySelectedOptions

  return {
    ...pagination,
    search: debouncedSearch.value,
    ...toValue(selectedOptions)
  }
})

const { data: imageBank } = useGetImageBank(params, enabled)
const { mutate: updateMultipleProductsDimension } = useUpdateMultipleProductsDimension()

watch(imageBank, () => {
  if (!imageBank.value?.data) return
  imageBankRef.value = toRaw(imageBank.value.data)
})

onMounted(() => {
  if (!imageBankUploadedFile.value) return
  imageBankRef.value = imageBankUploadedFile.value
})

const imageBankRef = ref<ImageBank[]>([])

const productId = ref(0)
const dimensions = ref<{ width: null | string; height: null | string }>({
  width: null,
  height: null
})
const imageUrl = ref()

function handleClickImage(product: ImageBank) {
  showDialogEditProduct.value = true
  productId.value = product.id
  dimensions.value = { width: product.width, height: product.height }
  imageUrl.value = product.imageUrl
}

const updatedProducts = ref(new Map())

function handleUpdateMultipleProductsDimension() {
  const productsFormatted = Array.from(updatedProducts.value.values())

  updateMultipleProductsDimension(productsFormatted)
}
</script>

<template>
  <div class="flex flex-col mt-10 mb-20 overflow-hidden rounded-xl max-2lg:hidden">
    <DataTable
      :value="imageBankRef"
      sortMode="single"
      size="large"
      scroll-height="600px"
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

      <Column body-class="!text-neutral-500" sortable header="Imagem">
        <template #body="{ data }">
          <Button v-if="!data?.imageUrl" unstyled @click="() => handleClickImage(data)">
            <div
              class="text-[10px] flex flex-col justify-center items-center w-16 h-16 border-[1px] border-dashed border-neutral-300 text-neutral-400 rounded-md"
            >
              <i class="pi pi-image" />
              <p class="text-[10px] text-center">Anexar Imagem</p>
            </div>
          </Button>
          <img
            @click="() => handleClickImage(data)"
            v-else
            :src="data.imageUrl"
            class="h-[50px] w-[30px] object-contain mx-auto"
            alt=""
          />
        </template>
      </Column>

      <Column
        field="tamanhoProduto"
        body-class="!text-neutral-500 text-sm text-nowrap"
        sortable
        header="Tamanho do Produto"
      >
        <template #body="{ data, index }">
          <div class="flex items-center">
            <div class="flex gap-8">
              <InputText
                class="max-w-32"
                placeholder="Altura"
                type="number"
                v-model="imageBankRef[index].height"
                @update:model-value="
                  () => {
                    updatedProducts.set(data.id, {
                      id: data.id,
                      width: Number(imageBankRef[index].width),
                      height: Number(imageBankRef[index].height)
                    })
                  }
                "
              />

              <InputText
                class="max-w-32"
                placeholder="Largura"
                type="number"
                v-model="imageBankRef[index].width"
                @update:model-value="
                  () => {
                    updatedProducts.set(data.id, {
                      id: data.id,
                      width: Number(imageBankRef[index].width),
                      height: Number(imageBankRef[index].height)
                    })
                  }
                "
              />
            </div>
            <TableAspectRatioOff class="ml-4" />
          </div> </template
      ></Column>

      <Column
        field="ean"
        body-class="!text-neutral-500 text-sm text-nowrap"
        sortable
        header="EAN"
      />

      <Column
        field="description"
        body-class="!text-neutral-500 text-sm text-nowrap"
        sortable
        header="Descrição"
        class="text-nowrap"
      />
    </DataTable>
    <Paginator
      :total-records="imageBank?.meta.total"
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
    <DataView unstyled :value="imageBankRef" data-key="id" class="rounded-t-xl">
      <template #header>
        <div class="flex flex-col items-center justify-between gap-5 p-5 mb-2 rounded-xl">
          <IconField class="flex items-center w-full">
            <InputIcon class="pi pi-search" />
            <InputText
              :v-model="search"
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
                class="flex items-center gap-5 py-1 dark:text-neutral-50 text-neutral-950"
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
          <div v-for="(item, index) in slotProps.items" :key="index">
            <div class="px-4 py-3 border-t border-surface-200 dark:border-neutral-800">
              <DataViewComponent title="Imagem">
                <div>
                  <Button v-if="!item?.imageUrl" unstyled @click="() => handleClickImage(item)">
                    <div
                      class="text-[10px] flex flex-col justify-center items-center w-16 h-16 border-[1px] border-dashed border-neutral-300 text-neutral-400 rounded-md"
                    >
                      <i class="pi pi-image" />
                      <p class="text-[10px] text-center">Anexar Imagem</p>
                    </div>
                  </Button>
                  <img
                    @click="() => handleClickImage(item)"
                    v-else
                    :src="item.imageUrl"
                    class="h-[50px] w-[30px] object-contain mx-auto"
                    alt=""
                  />
                </div>
              </DataViewComponent>

              <DataViewComponent title="EAN">
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.ean }}
                </div>
              </DataViewComponent>

              <DataViewComponent title="Descrição">
                <div
                  class="w-44 text-right rounded-full font-semibold text-xs py-1 text-neutral-500"
                >
                  {{ item.description }}
                </div>
              </DataViewComponent>

              <DataViewComponent title="Tamanho do Produto" :isLast="true">
                <div class="flex md:h-9 items-center justify-center">
                  <div class="flex flex-col sm:flex-row gap-4 items-center">
                    <InputText
                      class="max-w-32"
                      placeholder="Altura"
                      type="number"
                      v-model="imageBankRef[index].height"
                      @update:model-value="
                        () => {
                          updatedProducts.set(item.id, {
                            id: item.id,
                            width: Number(imageBankRef[index].width),
                            height: Number(imageBankRef[index].height)
                          })
                        }
                      "
                    />

                    <InputText
                      class="max-w-32"
                      placeholder="Largura"
                      type="number"
                      v-model="imageBankRef[index].width"
                      @update:model-value="
                        () => {
                          updatedProducts.set(item.id, {
                            id: item.id,
                            width: Number(imageBankRef[index].width),
                            height: Number(imageBankRef[index].height)
                          })
                        }
                      "
                    />
                  </div>
                  <TableAspectRatioOff class="ml-2" />
                </div>
              </DataViewComponent>
            </div>
          </div>
        </div>
      </template>
    </DataView>
    <Paginator
      :total-records="imageBank?.meta.total"
      :rows="pagination.perPage"
      v-on:page="
        (pageState) => {
          pagination.page = pageState.page + 1
        }
      "
      v-model:first="rowIndex"
    />
  </div>

  <ImageLibraryEditProduct
    v-model:show-dialog-edit-product="showDialogEditProduct"
    v-model:product-id="productId"
    v-model:dimensions="dimensions"
    v-model:image-url="imageUrl"
  />

  <BottomBar>
    <Button
      unstyled
      type="submit"
      class="flex md:gap-2 items-center justify-center font-medium rounded-full w-1/2 h-12 max-w-80 text-neutral-500 border-[1px] border-neutral-400 dark:border-neutral-500 md:text-nowrap"
    >
      <i class="pi pi-file-arrow-up"></i>
      Anexar Arquivo com Imagens
    </Button>
    <Button
      label="Enviar"
      rounded
      class="w-1/2 md:w-56 h-12"
      @click="handleUpdateMultipleProductsDimension"
    />
  </BottomBar>
</template>
