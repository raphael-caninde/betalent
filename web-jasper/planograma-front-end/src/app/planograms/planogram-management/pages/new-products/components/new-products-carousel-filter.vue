<script setup lang="tsx">
import { storeToRefs } from 'pinia'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useViewPlanogramStore } from '@/core/stores/view-planogram.store'

import { NewProductsHooks } from '../../../model/hooks/new-products-hooks'
import type { NewProductsSelectedFilter } from '../../../model/models/new-product'

const { search, searchEan, ean, changeStatusFoundProduct } = storeToRefs(useViewPlanogramStore())
const route = useRoute()

const router = useRouter()

const params = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as NewProductsSelectedFilter

  return {
    storeId: queriesFormatted.storeId,
    companyId: queriesFormatted.companyId
  }
})

const { data: products } = NewProductsHooks.useGetNewProducts(params)

const responsiveOptions = ref([
  {
    breakpoint: '1680px',
    numVisible: 10,
    numScroll: 1
  },
  {
    breakpoint: '1580px',
    numVisible: 8,
    numScroll: 1
  },
  {
    breakpoint: '1380px',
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
    numVisible: 4,
    numScroll: 1
  },
  {
    breakpoint: '600px',
    numVisible: 3,
    numScroll: 1
  },
  {
    breakpoint: '480px',
    numVisible: 2,
    numScroll: 1
  }
])

const productEan = computed(() => {
  const queries = route.query
  const queriesFormatted = useFormatQueries(queries) as NewProductsSelectedFilter

  return queriesFormatted?.ean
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
</script>

<template>
  <div>
    <Carousel
      :value="products"
      :numVisible="10"
      :numScroll="1"
      :responsiveOptions="responsiveOptions"
      orientation="horizontal"
    >
      <template #item="slotProps">
        <div
          class="carousel-card flex flex-col py-2 items-center gap-2 cursor-pointer justify-center mx-auto bg-neutral-50 dark:bg-neutral-950 max-w-[110px] h-[140px] rounded-md text-center text-[10px] px-2 overflow-hidden"
          :class="[productEan === slotProps.data.ean ? 'border-orange-400 border-2' : '']"
          @click="
            router.push({
              query: {
                ...route.query,
                ean: slotProps.data.ean,
                planogramId: slotProps.data.planogramId
              }
            })
          "
        >
          <img
            :src="`https://webhooks.webjasper.com.br/gondolas/produto.php?ean=${slotProps.data.ean}`"
            alt=""
            class="w-[58px] h-[58px] object-contain rounded-md"
          />
          <p class="max-w-[101px] max-h-12 text-ellipsis overflow-hidden break-words line-clamp-2">
            {{ slotProps.data.description }}
          </p>
          <span class="text-success-500 bg-success-500 bg-opacity-20 w-full rounded-full font-bold"
            >Restam {{ slotProps.data.days }} dias</span
          >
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
