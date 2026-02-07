<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, ref } from 'vue'

import AppLoading from '@/core/components/app-loading.vue'
import IconFormat from '@/core/components/icon-format.vue'
import ChevronDownIcon from '@/core/components/icons/chevron-down-icon.vue'
import { useCreatePlanogramActions } from '@/core/components/news/create-or-edit-planogram/create-planogram-actions'
import HeaderExport from '@/core/components/table-component/components/header-export.vue'
import HeaderResultPerPage from '@/core/components/table-component/components/header-result-per-page.vue'
import HeaderSearch from '@/core/components/table-component/components/header-search.vue'
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
import { NumberHelpers } from '@/core/infra/helpers/number-helpers'
import useExportTableFile from '@/core/model/hooks/use-export-table-file'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { GondulaProduct } from '@/core/model/models/planogram-products'

import { useCreateGondolaStore } from '../../../../../../core/stores/create-gondola-store'

const {
  productsPlanogram,
  productsAdded,
  productsDelete,
  productsLowPerformance,
  productsToInsert
} = storeToRefs(useCreateGondolaStore())

const { getProductsInPlanogram } = useCreatePlanogramActions()

const { pagination, resultsPerPageFormatted } = useTableSettings()

const { exportFile, items, toggle } = useExportTableFile()

const productsPlanogramArray = computed(() => {
  return Array.from(productsPlanogram.value.values())
})

const productsPlanogramList = computed(() => {
  let products: GondulaProduct[] = []

  if (searchInput.value) {
    products.push(
      ...productsPlanogramArray.value.filter((item) => item?.ean?.includes(searchInput.value))
    )
    products.push(
      ...productsPlanogramArray.value.filter((item) =>
        item?.productClientId?.toString()?.includes(searchInput.value)
      )
    )

    products.push(
      ...productsPlanogramArray.value.filter((item) =>
        item?.description?.includes(searchInput.value)
      )
    )

    return products
  }

  if (filterTable.value?.length > 0) {
    const filtersMap: Record<string, () => GondulaProduct[]> = {
      added: () => Array.from(productsAdded.value.values()),
      removed: () => Array.from(productsDelete.value.values()),
      low_performance: () => Array.from(productsLowPerformance.value.values()),
      out_range: () => Array.from(productsToInsert.value.values()),
      in_planogram: () => getProductsInPlanogram()
    }

    for (const key in filtersMap) {
      if (filterTable.value.includes(key)) {
        products = [...products, ...filtersMap[key]()]
      }
    }

    return products
  }

  return productsPlanogramArray.value
})

const searchInput = ref()

const productsPlanogramFiltered = ref<GondulaProduct[]>([])

const filterTable = ref()
const filterTableOptions = [
  { label: 'Excluidos', value: 'removed' },
  { label: 'Adicionados', value: 'added' },
  { label: 'Baixa Performance', value: 'low_performance' },
  { label: 'Para Inserir', value: 'out_range' },
  { label: 'No Planograma', value: 'in_planogram' }
]

const dt = ref()
const exportCSV = () => {
  dt.value.exportCSV()
}
</script>

<template>
  <div class="flex flex-col mt-5 mb-10 overflow-hidden rounded-xl max-2lg:hidden">
    <DataTable
      :value="productsPlanogramList"
      sortMode="single"
      size="large"
      striped-rows
      scrollHeight="600px"
      scrollable
      ref="dt"
      paginator
      :rows="pagination.perPage"
      class="bg-neutral-50 dark:bg-neutral-950 h-[762px]"
    >
      <template #loading>
        <div class="">
          <AppLoading class="!w-[200px] !h-[200px]" />
        </div>
      </template>

      <template #paginatorstart>
        <div class="flex gap-2">
          <p class="font-semibold">Total de Produtos:</p>
          <p>{{ productsPlanogramList.length }}</p>
        </div>
      </template>

      <template #paginatorend>
        <div class="flex gap-2 h-14 !invisible">
          <p class="font-semibold">Total de Produtos:</p>
          <p>{{ productsPlanogramList.length }}</p>
        </div>
      </template>

      <template #header>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-4 table-header">
          <div class="flex gap-5">
            <HeaderSearch v-model:search="searchInput" />
            <MultiSelect
              v-model="filterTable"
              :options="filterTableOptions"
              optionLabel="label"
              optionValue="value"
              placeholder="Status do Produto"
              class="!w-[250px]"
            />
          </div>

          <div class="flex items-center gap-5">
            <HeaderResultPerPage v-model:per-page="pagination.perPage" />

            <HeaderExport :csv="exportCSV" />
          </div>
        </div>
      </template>

      <Column body-class="!text-neutral-500 text-sm" header="Imagem" class="sort-filter-image">
        <template #body="slotProps">
          <div class="flex items-center gap-4 justify-center">
            <img
              :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${slotProps.data.ean}`"
              class="w-[30px] h-[50px]"
              alt="store"
            />
          </div>
        </template>
      </Column>

      <Column
        body-class="!text-neutral-500 text-sm"
        field="productClientId"
        header="ID"
        class="sort-filter-id whitespace-nowrap"
      />

      <Column
        body-class="!text-neutral-500 text-sm"
        field="ean"
        header="EAN"
        class="sort-filter-ean whitespace-nowrap"
      />

      <Column
        body-class="!text-neutral-500 text-sm"
        field="description"
        header="Descrição"
        class="sort-filter-description"
      />

      <Column
        body-class="!text-neutral-500 text-sm"
        header="Preço de Venda"
        class="sort-filter-total-sold whitespace-nowrap"
      >
        <template #body="slotProps">
          <p class="text-sm font-normal !text-neutral-500">
            {{ NumberHelpers.formatCurrency(slotProps.data?.details?.soldPrice, 'pt-BR') }}
          </p>
        </template>
      </Column>

      <Column
        body-class="!text-neutral-500 text-sm"
        field="details.sales.soldQuantity"
        header="Quantidade Vendida"
        class="sort-filter-stock whitespace-nowrap"
      />

      <Column
        body-class="!text-neutral-500 text-sm"
        field="averageMargin"
        header="Margem"
        class="sort-filter-average-margin whitespace-nowrap"
      >
        <template #body="slotProps">
          <p class="text-sm font-normal !text-neutral-500">
            {{
              NumberHelpers.formatCurrency(slotProps.data?.details?.sales?.averageMargin, 'pt-BR')
            }}
          </p>
        </template>
      </Column>

      <Column
        body-class="!text-neutral-500 text-sm"
        header="Custo Atual"
        class="sort-filter-cost whitespace-nowrap"
      >
        <template #body="slotProps">
          <p class="text-sm font-normal !text-neutral-500">
            {{ NumberHelpers.formatCurrency(slotProps.data?.details?.cost, 'pt-BR') }}
          </p>
        </template>
      </Column>

      <Column
        body-class="!text-neutral-500 text-sm"
        header="Preço Médio"
        class="sort-filter-average-price whitespace-nowrap"
      >
        <template #body="slotProps">
          <p class="text-sm font-normal !text-neutral-500">
            {{
              NumberHelpers.formatCurrency(slotProps.data?.details?.sales?.averagePrice, 'pt-BR')
            }}
          </p>
        </template>
      </Column>

      <Column
        body-class="!text-neutral-500 text-sm"
        field="details.stock"
        header="Estoque"
        class="sort-filter-stock whitespace-nowrap"
      />

      <Column
        body-class="!text-neutral-500 text-sm"
        header="Data de Cadastro"
        class="sort-filter-product-registration-date whitespace-nowrap"
      >
        <template #body="slotProps">
          <p class="text-sm font-normal !text-neutral-500">
            {{
              slotProps.data?.details?.registrationDate?.includes('0000')
                ? 'Data não cadastrada'
                : DateHelpers.formatDateCreatePlanogram(slotProps?.data?.details?.registrationDate)
            }}
          </p>
        </template>
      </Column>
    </DataTable>
  </div>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl 2lg:hidden">
    <DataView
      paginator
      :rows="pagination.perPage"
      :value="searchInput ? productsPlanogramFiltered : productsPlanogramList"
      data-key="id"
    >
      <template #header>
        <div class="flex flex-col items-center justify-between gap-5 pt-4 pb-2">
          <IconField class="flex items-center w-full">
            <InputIcon class="pi pi-search" />
            <InputText
              v-model="searchInput"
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
          <div
            v-for="(item, index) in slotProps.items"
            :key="index"
            class="px-4 py-3"
            :class="
              index % 2 === 0
                ? 'bg-neutral-50 dark:bg-neutral-950'
                : 'bg-neutral-200 dark:bg-neutral-800'
            "
          >
            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium">Imagem</p>
              <img
                :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${item.ean}`"
                class="w-[30px] h-[50px]"
                alt="store"
              />
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium">ID</p>
              <p class="text-right">{{ item.id }}</p>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium">EAN</p>
              <p class="text-right">{{ item.ean }}</p>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium">Preço de Venda R$</p>
              <p v-if="item?.totalSold" class="text-right">
                {{ NumberHelpers.formatCurrency(item.totalSold, 'pt-BR') }}
              </p>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium">Quantidade vendida</p>
              <p class="text-right">{{ item?.details?.sales?.soldQuantity }}</p>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium">Margem</p>
              <p class="text-right">
                {{ NumberHelpers.formatCurrency(item?.details?.sales?.averageMargin, 'pt-BR') }}
              </p>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium">Custo Atual</p>
              <p v-if="item?.cost" class="text-right">
                {{ NumberHelpers.formatCurrency(item.cost, 'pt-BR') }}
              </p>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium">Preço Médio</p>
              <p class="text-right">
                {{ NumberHelpers.formatCurrency(item?.details?.sales?.averagePrice, 'pt-BR') }}
              </p>
            </div>

            <div
              class="flex justify-between gap-4 pb-1 mb-3 border-b-2 border-dashed border-neutral-300 dark:border-neutral-700"
            >
              <p class="font-medium">Estoque</p>
              <p class="text-right">{{ item?.details?.stock }}</p>
            </div>

            <div class="flex justify-between gap-4 pb-1 mb-3">
              <p class="font-medium">Data de Cadastro</p>
              <p v-if="item?.productRegistrationDate" class="text-right">
                {{ DateHelpers.formatDate(item.productRegistrationDate.toString()) }}
              </p>
            </div>
          </div>
        </div>
      </template>
    </DataView>
  </div>
</template>
