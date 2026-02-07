<script setup lang="tsx">
import { computed, ref } from 'vue'

import CookieIcon from '@/core/components/icons/cookie-icon.vue'

const categories = defineModel<Record<string, string>>('categories')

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

const categoriesFormatted = computed(() => {
  return Object.values(categories.value as object)
})
</script>

<template>
  <div>
    <Carousel
      :value="categoriesFormatted"
      :numVisible="12"
      :numScroll="1"
      :responsiveOptions="responsiveOptions"
    >
      <template #item="slotProps">
        <div
          class="flex flex-col items-center gap-2 justify-center mx-auto bg-neutral-50 dark:bg-neutral-950 max-w-[101px] h-[91px] rounded-md text-center text-xs px-2 overflow-hidden"
        >
          <component :is="CookieIcon" class="h-7 w-7 fill-neutral-950 dark:fill-neutral-50" />
          <p class="max-w-[101px] max-h-12 text-ellipsis overflow-hidden break-words line-clamp-3">
            {{ slotProps.data }}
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
