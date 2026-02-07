<script setup lang="tsx">
import { NumberHelpers } from '@/core/infra/helpers/number-helpers'

const cost = defineModel<number | string>({ default: 0 })
</script>

<template>
  <p class="text-sm font-normal !text-neutral-500">
    {{ NumberHelpers.formatCurrency(`${cost}`, 'pt-BR') }}
  </p>
</template>
