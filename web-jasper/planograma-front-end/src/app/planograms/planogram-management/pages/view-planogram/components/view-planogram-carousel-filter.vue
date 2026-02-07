<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import type { ViewPlanogramSelectedFilter } from '@/app/planograms/planogram-management/model/models/view-planogram'
import StoreMarket from '@/core/components/icons/document-superstore-icon.vue'
import { useGetPlanogramsFilter } from '@/core/model/hooks/filters/use-get-planograms-filter'
import { FilterHooks } from '@/core/model/hooks/filters-tenant/filters-hooks'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'
import { useViewPlanogramStore } from '@/core/stores/view-planogram.store'

const { search, searchEan, ean, changeStatusFoundProduct } = storeToRefs(useViewPlanogramStore())
const route = useRoute()
const router = useRouter()

const { isWebjasper } = useVerifyUserGroup()

const planogramsParams = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as ViewPlanogramSelectedFilter

  return {
    storeIds: queriesFormatted?.storeId,
    status: ['pending', 'rejected', 'in_approval', 'approved', 'updated']
  }
})

const paramsPlanograms = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as ViewPlanogramSelectedFilter

  return {
    companyId: queriesFormatted.companyId,
    storeIds: queriesFormatted.storeId,
    status: ['in_approval', 'rejected', 'updated', 'approved', 'pending']
  }
})

const { data: planogramsOptions } = FilterHooks.tenant.useGetPlanograms(planogramsParams)
const { data: planogramsOptionsWebjasper } = useGetPlanogramsFilter(paramsPlanograms)

const responsiveOptions = ref([
  {
    breakpoint: '1680px',
    numVisible: 10,
    numScroll: 1
  },
  {
    breakpoint: '1480px',
    numVisible: 8,
    numScroll: 1
  },
  {
    breakpoint: '1280px',
    numVisible: 6,
    numScroll: 1
  },
  {
    breakpoint: '1080px',
    numVisible: 5,
    numScroll: 1
  },
  {
    breakpoint: '950px',
    numVisible: 4,
    numScroll: 1
  },
  {
    breakpoint: '850px',
    numVisible: 3,
    numScroll: 1
  },
  {
    breakpoint: '767px',
    numVisible: 5,
    numScroll: 1
  },
  {
    breakpoint: '685px',
    numVisible: 4,
    numScroll: 1
  },
  {
    breakpoint: '550px',
    numVisible: 3,
    numScroll: 1
  },
  {
    breakpoint: '450px',
    numVisible: 2,
    numScroll: 1
  }
])

const planogramId = computed(() => {
  const queries = route.query

  const queriesFormatted = useFormatQueries(queries) as ViewPlanogramSelectedFilter

  return queriesFormatted?.planogramId
})

onMounted(() => {
  setTimeout(() => {
    //Para carousel iniciar corretamente
    window.dispatchEvent(new Event('resize'))
  }, 800)

  document.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('.carousel-card')) {
      search.value = undefined
      searchEan.value = undefined
      ean.value = undefined
      changeStatusFoundProduct.value = !changeStatusFoundProduct.value
    }
  })
})

function handlePlanogramClick(planogramId: number) {
  router.push({ query: { ...route.query, planogramId } })
}
</script>

<template>
  <div>
    <Carousel
      :value="isWebjasper ? planogramsOptionsWebjasper : planogramsOptions"
      :numVisible="10"
      :numScroll="1"
      :responsiveOptions="responsiveOptions"
      orientation="horizontal"
    >
      <template #item="slotProps">
        <div
          class="carousel-card flex flex-col gap-1 items-center cursor-pointer justify-center mx-auto bg-neutral-50 dark:bg-neutral-950 max-w-[120px] h-[91px] rounded-md text-center text-xs px-2 overflow-hidden"
          :class="[planogramId === slotProps.data.value ? 'border-orange-400 border-2' : '']"
          @click="handlePlanogramClick(slotProps.data.value)"
        >
          <component :is="StoreMarket" class="h-auto w-7 fill-neutral-950 dark:fill-neutral-50" />
          <p class="max-w-[110px] max-h-12 text-ellipsis overflow-hidden break-words line-clamp-3">
            {{ slotProps.data.label }}
          </p>
        </div>
      </template>
      <template #previcon>
        <i class="pi pi-angle-left text-neutral-950 dark:text-neutral-50" style="font-size: 20px" />
      </template>
      <template #nexticon>
        <i
          class="pi pi-angle-right text-neutral-950 dark:text-neutral-50"
          style="font-size: 20px"
        />
      </template>
    </Carousel>
  </div>
</template>

<style lang="css">
.p-carousel-indicator-button {
  width: 10px !important;
  height: 10px !important;
  border-radius: 100% !important;
}

.p-carousel-prev-button {
  background-color: #ffffff !important;
  border-radius: 15px !important;
  height: 40px;
  width: 40px !important;
  min-width: 40px;
}

.app-dark .p-carousel-prev-button {
  background-color: #0c0c0c !important;
}

.app-dark .p-carousel-next-button {
  background-color: #0c0c0c !important;
}

.p-carousel-next-button {
  background-color: #ffffff !important;
  border-radius: 15px !important;
  height: 40px;
  width: 40px;
  min-width: 40px;
}
</style>
