<script setup lang="ts">
import type { Component } from 'vue'

defineProps<EmptyFilterProps>()

interface EmptyFilterProps {
  title: string
  subtitle: string
  icon: Component | string
}
</script>

<template>
  <div class="mt-[102px] p-12">
    <div class="flex flex-col items-center">
      <div
        class="flex justify-center items-center w-[100px] h-[100px] border-2 border-dashed rounded-full mb-4 border-neutral-500 dark:border-neutral-500"
      >
        <i
          v-if="typeof icon === 'string'"
          class="!text-[30px] m-auto text-neutral-500"
          :class="icon"
        />
        <component v-else :is="icon" class="w-[50px] h-[50px] text-neutral-500 stroke-[0.3]" />
      </div>
      <h2 class="mt-2 text-neutral-600 dark:!text-neutral-400 text-base font-bold text-center">
        {{ title }}
      </h2>
      <p class="text-neutral-500 mt-1 text-center font-normal text-sm">
        {{ subtitle }}
      </p>
    </div>
  </div>
</template>
