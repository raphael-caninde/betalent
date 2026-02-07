<script setup lang="tsx">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramsMount } from '@/core/model/hooks/use-get-planograms-mount'

import type { ViewPlanogramSelectedFilter } from '../../../model/models/view-planogram'
import Progress from './view-planogram-progress.vue'

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const { planogramId, companyId } = useFormatQueries(queries) as ViewPlanogramSelectedFilter
  return { planogramId, companyId }
})

const { data } = useGetPlanogramsMount(params)

const products = computed(() => {
  if (!data.value) return []

  const groupedProducts: Record<string, any> = {}

  data.value.graphSuppliers.forEach((supplier) => {
    if (supplier.name) {
      const supplierName = supplier.name
      const cnpj = supplier.cnpj

      if (!groupedProducts[supplierName]) {
        groupedProducts[supplierName] = {
          supplier,
          cnpj,
          products: []
        }
      }
      supplier.itens?.forEach((product) => {
        groupedProducts[supplierName].products.push({
          image: `https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${product.ean}`,
          EAN: product.ean,
          sales: product.totalSoldPercent,
          quantity: product.totalSoldQuantityPercent,
          exposition: product.occupationPercent
        })
      })
    }
  })
  return Object.values(groupedProducts)
})
</script>

<template>
  <TabPanel value="2" class="!px-0">
    <div class="bg-neutral-50 dark:bg-neutral-950 rounded-xl py-8 px-4 mt-8">
      <div class="mb-5">Participação de Venda de Fornecedores</div>

      <div class="w-full max-h-[70dvh] lg:max-h-[650px] overflow-y-auto">
        <div
          v-for="supplier in products"
          v-bind:key="supplier.supplier.name"
          class="w-full flex flex-col justify-center 2xl:justify-between gap-4 mb-5 border-b border-neutral-100 dark:border-neutral-900 pb-5"
        >
          <p class="font-bold text-neutral-700 dark:text-neutral-300 text-sm">
            {{ supplier.supplier.name }} ({{ supplier.supplier.cnpj }})
          </p>

          <div class="w-full grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-4">
            <div
              class="flex flex-row w-full items-center justify-center gap-2 border-y-2 p-2 border-neutral-100 dark:border-neutral-900 lg:gap-4 shadow-[0_1px_2px_0_rgba(0,0,0,0.25)] dark:shadow-[0_1px_2px_0_rgba(255,255,255,0.25)]"
              v-for="product in supplier.products"
              v-bind:key="product.EAN"
            >
              <img :src="product.image" :alt="product.EAN" class="w-[30px] h-[50px]" />

              <p class="break-words min-w-[40px]">
                {{ product.EAN }}
              </p>

              <div class="flex flex-col">
                <Progress
                  color="#4EA259"
                  name="Vendas"
                  :percentage="Number((product.sales * 100).toFixed(2))"
                />
                <Progress
                  color="#7D808A"
                  name="QTD"
                  :percentage="Number((product.quantity * 100).toFixed(2))"
                />
                <Progress
                  color="#ED7C2F"
                  name="Exposição"
                  :percentage="Number((product.exposition * 100).toFixed(2))"
                />
              </div>
            </div>
          </div>

          <div
            class="flex flex-row w-full items-center gap-5 justify-center border-y-2 p-2 border-neutral-100 dark:border-neutral-900 md:gap-20 lg:min-w-fit shadow-[0_1px_2px_0_rgba(0,0,0,0.25)] dark:shadow-[0_1px_2px_0_rgba(255,255,255,0.25)]"
          >
            <p>
              Dados<br />
              Fornecedor
            </p>

            <div class="flex flex-col">
              <Progress
                name="Vendas"
                color="#4EA259"
                :percentage="Number((supplier.supplier.totalSoldPercent * 100).toFixed(0))"
              />
              <Progress
                name="QTD"
                color="#7D808A"
                :percentage="Number((supplier.supplier.totalSoldQuantityPercent * 100).toFixed(0))"
              />
              <Progress
                color="#ED7C2F"
                name="Exposição"
                :percentage="Number((supplier.supplier.occupationPercent * 100).toFixed(0))"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </TabPanel>
</template>
