<script setup lang="tsx">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import type { ViewPlanogramSelectedFilter } from '@/app/planograms/planogram-management/model/models/view-planogram'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramsMount } from '@/core/model/hooks/use-get-planograms-mount'

import Progress from './view-planogram-progress.vue'

const route = useRoute()

const params = computed(() => {
  const queries = route.query
  const { planogramId, companyId } = useFormatQueries(queries) as ViewPlanogramSelectedFilter
  return { planogramId, companyId }
})

const { data } = useGetPlanogramsMount(params)
</script>

<template>
  <TabPanel value="1" class="!px-0">
    <div class="bg-neutral-50 dark:bg-neutral-950 rounded-xl py-8 px-4 mt-8">
      <div class="mb-5">Participação de Venda X Exposição</div>

      <div
        v-if="params.planogramId"
        class="w-full grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-4 max-h-[70dvh] lg:max-h-[650px] overflow-y-auto"
      >
        <div
          class="flex w-full items-center justify-center gap-2 border-y p-2 border-neutral-100 dark:border-neutral-900 shadow-[0_1px_2px_0_rgba(0,0,0,0.25)] dark:shadow-[0_1px_2px_0_rgba(255,255,255,0.25)]"
          v-for="product in data?.graphProducts"
          v-bind:key="product.ean"
        >
          <img
            :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${product?.ean}`"
            :alt="product.ean"
            class="w-[30px] h-auto"
          />

          <p class="break-words min-w-[40px]">
            {{ product.ean }}
          </p>

          <div class="flex flex-col">
            <Progress
              color="#4EA259"
              name="Vendas"
              :percentage="Number((product.totalSoldPercent * 100).toFixed(2))"
            />
            <Progress
              color="#7D808A"
              name="QTD"
              :percentage="Number((product.totalSoldQuantityPercent * 100).toFixed(2))"
            />
            <Progress
              color="#ED7C2F"
              name="Exposição"
              :percentage="Number((product.occupationPercent * 100).toFixed(2))"
            />
          </div>
        </div>
      </div>
    </div>
  </TabPanel>
</template>
