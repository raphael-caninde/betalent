<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'

import PalletRackSide from './icons/pallet-rack-side.vue'

interface Props {
  right?: boolean
}

const { right = false } = defineProps<Props>()

const containerRef = ref<HTMLElement>()
const containerHeight = ref(0)

const palletRackCount = computed(() => {
  if (containerHeight.value === 0) return 6

  const palletHeight = 80
  return Math.floor(containerHeight.value / palletHeight)
})

const isLeft = computed(() => !right)
const isRight = computed(() => right)

onMounted(async () => {
  await nextTick()
  if (containerRef.value?.parentElement) {
    containerHeight.value = containerRef.value.parentElement.offsetHeight
  } else if (containerRef.value) {
    containerHeight.value = containerRef.value.offsetHeight
  }
})
</script>

<template>
  <div ref="containerRef" class="h-full w-fit flex">
    <div
      v-if="isLeft"
      class="bg-neutral-50 w-5 h-full flex flex-col gap-1 overflow-hidden border-2 border-neutral-500"
    >
      <div class="flex justify-center gap-[2px]" v-for="pattern in 500" :key="pattern">
        <div class="bg-black w-[3px] h-[8px]" />
        <div class="bg-black w-[3px] h-[8px]" />
      </div>
    </div>

    <div
      v-if="isRight"
      class="bg-neutral-50 w-[10px] h-full flex flex-col gap-1 overflow-hidden border-2 border-neutral-500 absolute -left-0.5 z-10"
    >
      <div class="flex justify-center gap-[2px]" v-for="pattern in 500" :key="pattern">
        <div class="bg-black w-[1px] h-[8px]" />
        <div class="bg-black w-[1px] h-[8px]" />
      </div>
    </div>

    <div class="flex flex-col h-full gap-[6px] pt-6 overflow-hidden">
      <PalletRackSide
        v-for="pallet in palletRackCount"
        :key="pallet"
        :class="{
          'h-[90px] w-auto flex-shrink-0 -translate-x-[4px]': isLeft,
          'h-[90px] w-auto flex-shrink-0 scale-x-[-1] translate-x-[4px]': isRight
        }"
      />
    </div>

    <div
      v-if="isLeft"
      class="bg-neutral-50 w-[10px] h-full flex flex-col gap-1 overflow-hidden border-2 border-neutral-500 absolute -right-0.5"
    >
      <div class="flex justify-center gap-[2px]" v-for="pattern in 500" :key="pattern">
        <div class="bg-black w-[1px] h-[8px]" />
        <div class="bg-black w-[1px] h-[8px]" />
      </div>
    </div>

    <div
      v-if="isRight"
      class="bg-neutral-50 w-5 h-full flex flex-col gap-1 overflow-hidden border-2 border-neutral-500"
    >
      <div class="flex justify-center gap-[2px]" v-for="pattern in 500" :key="pattern">
        <div class="bg-black w-[3px] h-[8px]" />
        <div class="bg-black w-[3px] h-[8px]" />
      </div>
    </div>
  </div>
</template>
