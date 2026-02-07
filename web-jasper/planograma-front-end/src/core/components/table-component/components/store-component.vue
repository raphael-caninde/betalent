<script setup lang="tsx">
import { useGetCompanyClient } from '@/core/model/hooks/use-get-company-client'

const storeName = defineModel<any>()

const { data: getCompany } = useGetCompanyClient()
const storeNameFormatted = storeName.value?.name || storeName.value
</script>

<template>
  <div class="flex items-center gap-4">
    <img :src="getCompany?.data.image!" class="w-[40px] h-[40px] rounded-full" :alt="storeName" />
    <p class="text-sm font-bold">{{ storeNameFormatted }}</p>
  </div>
</template>
