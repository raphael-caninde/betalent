<script setup lang="tsx">
import { DateHelpers } from '@/core/infra/helpers/date-helpers'
const date = defineModel<string>({ default: '' })
</script>

<template>
  <div class="flex items-center gap-4">
    <p class="text-sm font-normal !text-neutral-500">
      {{ DateHelpers.isoToLocaleDateString(date) }}
    </p>
  </div>
</template>
