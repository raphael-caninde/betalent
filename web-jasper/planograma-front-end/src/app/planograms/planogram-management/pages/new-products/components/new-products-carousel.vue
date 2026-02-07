<script setup>
import Carousel from 'primevue/carousel'
import { onMounted, ref } from 'vue'

const products = ref([])
const responsiveOptions = ref([
  { breakpoint: '1400px', numVisible: 6, numScroll: 3 },
  { breakpoint: '1199px', numVisible: 4, numScroll: 2 },
  { breakpoint: '767px', numVisible: 2, numScroll: 1 },
  { breakpoint: '575px', numVisible: 1, numScroll: 1 }
])

const mockProducts = [
  { id: 1, name: 'Leites', image: 'bamboo-watch.jpg', daysLeft: 30 },
  { id: 2, name: 'Doces', image: 'black-watch.jpg', daysLeft: 21 },
  { id: 3, name: 'Bomboniere', image: 'blue-band.jpg', daysLeft: 12 },
  { id: 4, name: 'Linha Pet', image: 'game-controller.jpg', daysLeft: 15 },
  { id: 5, name: 'Bebidas Alcoólicas', image: 'gaming-set.jpg', daysLeft: 12 },
  { id: 7, name: 'Cervejas', image: 'green-earbuds.jpg', daysLeft: 2 },
  { id: 8, name: 'Dogs', image: 'green-phone.jpg', daysLeft: 1 },
  { id: 9, name: 'Preservativos e Lubrificantes', image: 'yellow-watch.jpg', daysLeft: 26 }
]

onMounted(() => {
  products.value = mockProducts
})
</script>

<template>
  <div class="card">
    <Carousel
      :value="products"
      :numVisible="7"
      :numScroll="4"
      :responsiveOptions="responsiveOptions"
      :showIndicators="true"
    >
      <template #item="slotProps">
        <div
          class="carousel-card flex flex-col items-center gap-2 cursor-pointer justify-center mx-auto bg-neutral-50 dark:bg-neutral-950 max-w-[101px] h-[130px] rounded-md text-center text-xs px-2 overflow-hidden shadow-md"
        >
          <img
            :src="'https://primefaces.org/cdn/primevue/images/product/' + slotProps.data.image"
            :alt="slotProps.data.name"
            class="w-[54px] h-[61px] object-contain mb-1"
          />
          <div
            class="text-[10px] font-semibold text-neutral-800 dark:text-neutral-200 whitespace-nowrap"
          >
            {{ slotProps.data.name }}
          </div>
          <div
            class="text-[10px] font-bold bg-green-100 text-green-700 whitespace-nowrap px-1 rounded-md"
          >
            Restam {{ slotProps.data.daysLeft }} dias
          </div>
        </div>
      </template>
    </Carousel>
  </div>
</template>
