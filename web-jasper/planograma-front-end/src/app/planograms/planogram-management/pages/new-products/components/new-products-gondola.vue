<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'

import GondolaDesktopComponent from '@/core/components/gondola/gondola-component/gondola-desktop-component.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useGetPlanogramsMount } from '@/core/model/hooks/use-get-planograms-mount'
import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'
import { useViewPlanogramStore } from '@/core/stores/view-planogram.store'

import type { NewProductsSelectedFilter } from '../../../model/models/new-product'

const componentRef = defineModel('componentRef')

const route = useRoute()

const paramsGondola = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as NewProductsSelectedFilter

  return {
    planogramId: queriesFormatted?.planogramId || 500,
    ean: queriesFormatted.ean,
    companyId: queriesFormatted.companyId
  }
})

const { data: gondulas } = useGetPlanogramsMount(paramsGondola)

const { isZoomActive } = storeToRefs(useGondolaVisualizationStore())

const { ean } = storeToRefs(useViewPlanogramStore())

watch(gondulas, () => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as NewProductsSelectedFilter

  setTimeout(() => {
    ean.value = queriesFormatted.ean
  }, 1500)
})
</script>

<template>
  <div
    class="bg-neutral-50 dark:bg-neutral-950 text-black rounded-xl overflow-hidden pt-10 pb-16 h-fit flex flex-col"
  >
    <div
      class="flex justify-between px-10 mb-10 items-center gap-5 flex-wrap max-xl:flex-col max-md:mb-0"
    >
      <div class="flex gap-5 text-neutral-950 dark:text-neutral-50 flex-wrap justify-center">
        <div class="flex gap-2">
          <p>Zoom</p>
          <ToggleSwitch v-model="isZoomActive" />
        </div>
      </div>
    </div>
    <div
      class="w-full h-fit px-10 overflow-x-auto overflow-y-hidden pb-12 max-md:pb-0 max-md:px-0 flex view-planogram"
    >
      <GondolaDesktopComponent
        ref="componentRef"
        v-model:gondulas="gondulas"
        v-model:search-product="ean"
        :clickOnProducts="() => {}"
        class="trasnform max-md:scale-75 max-md:mx-0"
      />
    </div>
  </div>
</template>
