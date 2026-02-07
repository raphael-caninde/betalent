<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  text?: string
  contentClass?: string
  divClass?: string
  aditionalValidator?: boolean
}>()

const show = ref(false)

function showTooltip() {
  show.value = true && props.aditionalValidator
}

function hideTooltip() {
  show.value = false && props.aditionalValidator
}
</script>

<template>
  <div :class="['relative', props.divClass]" @mouseenter="showTooltip" @mouseleave="hideTooltip">
    <slot />

    <div
      v-if="show"
      :class="[
        'absolute z-50 top-full right-0 mt-1 p-2 text-xs text-white dark:text-black bg-neutral-900 dark:bg-neutral-300 rounded shadow max-w-40 w-64 text-center',
        props.contentClass
      ]"
    >
      <slot name="content">
        {{ props.text }}
      </slot>

      <div class="absolute -top-1 right-4 w-2 h-2 rotate-45 bg-neutral-900 dark:bg-neutral-300" />
    </div>
  </div>
</template>
