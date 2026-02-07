<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  right?: boolean
}

const { right = false } = defineProps<Props>()

const isLeft = computed(() => !right)
const isRight = computed(() => right)
</script>

<template>
  <div class="h-full w-fit flex">
    <div class="flex" v-if="isLeft">
      <div
        class="bg-neutral-50 w-3 h-full flex flex-col gap-1 overflow-hidden border-[1.5px] border-neutral-500"
      >
        <div class="flex justify-center gap-[2px]" v-for="pattern in 500" :key="pattern">
          <div class="bg-black w-[3px] h-[8px]" />
          <div class="bg-black w-[3px] h-[8px]" />
        </div>
      </div>
      <div class="h-full w-[2px] bg-neutral-500" />
    </div>

    <div
      v-if="isRight"
      class="bg-neutral-50 w-[10px] h-full flex flex-col gap-1 overflow-hidden border-[1.5px] border-neutral-500 absolute -left-0.5 z-10"
    >
      <div class="flex justify-center gap-[2px]" v-for="pattern in 500" :key="pattern">
        <div class="bg-black w-[1px] h-[8px]" />
        <div class="bg-black w-[1px] h-[8px]" />
      </div>
    </div>

    <div class="w-[25px]" />

    <div
      v-if="isLeft"
      class="bg-neutral-50 w-[10px] h-full flex flex-col gap-1 overflow-hidden border-[1.5px] border-neutral-500 absolute -right-0.5"
    >
      <div class="flex justify-center gap-[2px]" v-for="pattern in 500" :key="pattern">
        <div class="bg-black w-[1px] h-[8px]" />
        <div class="bg-black w-[1px] h-[8px]" />
      </div>
    </div>

    <div v-if="isRight" class="flex">
      <div class="h-full w-[2px] bg-neutral-500" />
      <div
        class="bg-neutral-50 w-3 h-full flex flex-col gap-1 overflow-hidden border-[1.5px] border-neutral-500"
      >
        <div class="flex justify-center gap-[2px]" v-for="pattern in 500" :key="pattern">
          <div class="bg-black w-[3px] h-[8px]" />
          <div class="bg-black w-[3px] h-[8px]" />
        </div>
      </div>
    </div>
  </div>
</template>
