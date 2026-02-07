<script setup lang="tsx">
import { DateTimeHelpers } from '@/core/infra/helpers/date-helpers'
// Formato de data-hora yyyy-mm-dd hh:mm:ss
const dateTime = defineModel<string>({ default: '' })

const dateTimeFormatted = DateTimeHelpers.isoToLocateDateTimeString(dateTime.value)
const date = dateTimeFormatted.split(',')[0]
const time = dateTimeFormatted.split(',')[1]
</script>

<template>
  <div class="flex items-center gap-4">
    <p class="text-sm font-normal !text-neutral-500">{{ date }} - {{ time }}</p>
  </div>
</template>
