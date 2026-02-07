<script setup lang="tsx">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { useExportTableData } from '@/app/planograms/dashboard/pages/main/components/use-export-table-data'
import CurrencyComponent from '@/core/components/table-component/components/currency-component.vue'
import DateFormattedComponent from '@/core/components/table-component/components/date-formatted-component.vue'
import HeaderExport from '@/core/components/table-component/components/header-export.vue'
import ImageComponent from '@/core/components/table-component/components/image-component.vue'
import StoreComponent from '@/core/components/table-component/components/store-component.vue'
import TableComponent from '@/core/components/table-component/table-component.vue'
import type { ExportDataParams } from '@/core/infra/service/export-data-service'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import useTableSettings from '@/core/model/hooks/use-table-settings'
import type { TableStructure } from '@/core/model/models/table-component'

import { useGetProducts } from '../../model/hooks/use-get-products'
import type { DataBaseSelectedOptions } from '../../model/models/produts'

const { pagination, sort, debouncedSearch, rowIndex } = useTableSettings()

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as DataBaseSelectedOptions

  return {
    ...pagination,
    ...sort,
    search: debouncedSearch.value,
    ...queriesFormatted
  }
})

const { data: products, isFetching } = useGetProducts(params)

const exportParams = computed<ExportDataParams>(() => {
  const queries = route.query
  const { categories, companyId, segments, storeIds, subCategories, subSegments, typeProduct } =
    useFormatQueries(queries) as DataBaseSelectedOptions

  return {
    categories,
    company_id: companyId,
    sections: subCategories,
    store_ids: storeIds,
    subsections: segments,
    groups: subSegments,
    subgroups: typeProduct
  }
})

const { handleExport: csv } = useExportTableData('csv', 'database_products', exportParams)

const { handleExport: xlsx } = useExportTableData('xlsx', 'database_products', exportParams)

const tableStructure: TableStructure = [
  { header: 'Loja', field: 'storeName', component: StoreComponent, sort: 'store_name' },
  { header: 'Imagem', field: 'ean', component: ImageComponent, sort: 'image' },
  { header: 'ID', field: 'id', component: null, sort: 'id' },
  { header: 'EAN', field: 'ean', component: null, sort: 'ean' },
  { header: 'Descrição', field: 'description', component: null, sort: 'description' },
  { header: 'Categoria', field: 'category', component: null, sort: 'category' },
  { header: 'Subcategoria', field: 'subcategory', component: null, sort: 'subcategory' },
  { header: 'Segmento', field: 'segment', component: null, sort: 'segment' },
  { header: 'Sub-Segmento', field: 'subsegment', component: null, sort: 'subsegment' },
  { header: 'Tipo de Produto', field: 'productType', component: null, sort: 'product_type' },
  { header: 'QTD Venda', field: 'soldQuantity', component: null, sort: 'sold_quantity' },
  { header: 'Venda R$', field: 'cost', component: CurrencyComponent, sort: 'total_sold' },
  { header: '% Margem Média', field: 'averageMargin', component: null, sort: 'average_margin' },
  { header: 'Custo Atual', field: 'cost', component: CurrencyComponent, sort: 'cost' },
  {
    header: 'Preço Médio',
    field: 'averagePrice',
    component: CurrencyComponent,
    sort: 'average_price'
  },
  { header: 'Estoque', field: 'stock', component: null, sort: 'stock' },
  {
    header: 'Data de Cadastro',
    field: 'productRegistrationDate',
    component: DateFormattedComponent,
    sort: 'product_registration_date'
  },
  {
    header: 'Data da Última Coleta',
    field: 'updatedAt',
    component: DateFormattedComponent,
    sort: 'updated_at'
  }
]
</script>

<template>
  <div class="flex flex-col mt-10 overflow-hidden rounded-xl">
    <TableComponent
      v-model:tableStructure="tableStructure"
      :dataTable="products?.data"
      v-model:pagination="pagination"
      v-model:rowIndex="rowIndex"
      v-model:search="debouncedSearch"
      :sort="sort"
      :isLoading="isFetching"
      :total="products?.meta.total || 0"
    >
      <template v-slot:header>
        <HeaderExport :csv="csv" :xlsx="xlsx" />
      </template>
    </TableComponent>
  </div>
</template>

<style lang="css">
.bg-neutral-200 {
  background: #e8e8ed !important;
}
.app-dark .bg-neutral-800 {
  background: #2f3033 !important;
}
</style>
